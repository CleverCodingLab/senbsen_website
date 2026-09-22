/**
 * Post-build static prerender for public marketing routes.
 * Fills #root with rendered HTML so LLMs/crawlers see body content in raw HTML.
 * The client hydrates via hydrateRoot when #root already has children (main.tsx).
 */
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const distDir = path.join(root, "dist");
const spaShellPath = path.join(distDir, ".spa-shell.html");

const STATIC_ROUTES = ["/", "/products/", "/blog/", "/contact/", "/bundle-package/"];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".txt": "text/plain",
  ".map": "application/json",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function loadEnvFiles() {
  for (const name of [".env.production.local", ".env.production", ".env.local", ".env"]) {
    const filePath = path.join(root, name);
    if (!fs.existsSync(filePath)) continue;
    for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  }
}

function getPublicApiUrl() {
  const base = process.env.VITE_API_URL || process.env.PRERENDER_API_URL || "http://localhost:3000/api";
  const normalized = base.replace(/\/$/, "");
  return normalized.endsWith("/public") ? normalized : `${normalized}/public`;
}

function extractSlugsFromTsExport(filePath, exportName) {
  const text = fs.readFileSync(filePath, "utf8");
  const marker = `export const ${exportName}`;
  const start = text.indexOf(marker);
  if (start === -1) return [];

  const arrayStart = text.indexOf("[", start);
  if (arrayStart === -1) return [];

  let depth = 0;
  let end = -1;
  for (let i = arrayStart; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "[") depth += 1;
    if (ch === "]") {
      depth -= 1;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (end === -1) return [];

  const section = text.slice(arrayStart, end + 1);
  const slugs = new Set();
  for (const match of section.matchAll(/\bslug:\s*["']([^"']+)["']/g)) {
    slugs.add(match[1]);
  }
  return [...slugs];
}

async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  const json = await res.json();
  return json.data ?? json;
}

async function prefetchPublicApi() {
  const publicApi = getPublicApiUrl();
  const t = Date.now();
  const [products, posts, homeProducts, categories, settings] = await Promise.all([
    fetchJson(`${publicApi}/products?t=${t}`).catch(() => []),
    fetchJson(`${publicApi}/blog-posts?t=${t}`).catch(() => []),
    fetchJson(`${publicApi}/home-products?t=${t}`).catch(() => []),
    fetchJson(`${publicApi}/categories?t=${t}`).catch(() => []),
    fetchJson(`${publicApi}/settings?t=${t}`).catch(() => null),
  ]);

  const productBySlug = new Map();
  for (const product of products) {
    if (product?.slug) productBySlug.set(product.slug, product);
  }

  const blogBySlug = new Map();
  for (const post of posts) {
    if (post?.slug) blogBySlug.set(post.slug, post);
  }

  return { products, posts, homeProducts, categories, settings, productBySlug, blogBySlug, publicApi };
}

async function discoverRoutes(apiCache) {
  const routes = new Set(STATIC_ROUTES);

  for (const product of apiCache.products) {
    if (product?.slug) routes.add(`/products/${product.slug}/`);
  }
  for (const post of apiCache.posts) {
    if (post?.slug) routes.add(`/blog/${post.slug}/`);
  }

  if (!apiCache.products.length && !apiCache.posts.length) {
    console.warn("[prerender] API returned no slugs; using mock slug fallbacks");
    const productSlugs = extractSlugsFromTsExport(path.join(root, "src/data/mockData.ts"), "products");
    const blogSlugs = extractSlugsFromTsExport(path.join(root, "src/data/blogPosts.ts"), "blogPosts");
    for (const slug of productSlugs) routes.add(`/products/${slug}/`);
    for (const slug of blogSlugs) routes.add(`/blog/${slug}/`);
  }

  return [...routes].sort((a, b) => a.localeCompare(b));
}

function routeToHtmlPath(route) {
  if (route === "/" || route === "") return path.join(distDir, "index.html");
  const segments = route.replace(/^\/+|\/+$/g, "").split("/");
  return path.join(distDir, ...segments, "index.html");
}

function ensureSpaShell() {
  const indexPath = path.join(distDir, "index.html");
  if (!fs.existsSync(indexPath)) {
    throw new Error("dist/index.html not found. Run `npm run build` first.");
  }

  const html = fs.readFileSync(indexPath, "utf8");
  const hasEmptyRoot = /<div id="root">\s*<\/div>/.test(html);

  if (hasEmptyRoot) {
    fs.copyFileSync(indexPath, spaShellPath);
    return;
  }

  if (!fs.existsSync(spaShellPath)) {
    const stripped = html.replace(/<div id="root">[\s\S]*?<\/div>/, '<div id="root"></div>');
    fs.writeFileSync(spaShellPath, stripped, "utf8");
  }
}

function createStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const url = new URL(req.url || "/", "http://localhost");
        let pathname = decodeURIComponent(url.pathname);
        if (pathname.endsWith("/")) pathname += "index.html";

        let filePath = path.join(distDir, pathname);
        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          filePath = path.join(filePath, "index.html");
        }

        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          const withIndex = path.join(distDir, pathname, "index.html");
          if (fs.existsSync(withIndex) && fs.statSync(withIndex).isFile()) {
            filePath = withIndex;
          } else {
            filePath = spaShellPath;
          }
        }

        const ext = path.extname(filePath).toLowerCase();
        const type = MIME[ext] || "application/octet-stream";
        res.writeHead(200, { "Content-Type": type });
        fs.createReadStream(filePath).pipe(res);
      } catch (error) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end(String(error));
      }
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, origin: `http://127.0.0.1:${port}` });
    });
  });
}

function cleanPrerenderedHtml(html, origin) {
  let next = html.replaceAll(origin, "");
  next = next.replace(/\sdata-cursor-ref="[^"]*"/g, "");
  next = next.replace(/\sdata-cursor-selectable="[^"]*"/g, "");
  next = next.replace(/<script[^>]*googleads[^>]*>[\s\S]*?<\/script>/gi, "");
  next = next.replace(/<script[^>]*googletagmanager[^>]*>[\s\S]*?<\/script>/gi, "");

  // Move Helmet meta/link tags to appear immediately after the <title> tag (before GTM and other tags)
  const helmetTagRegex = /<(?:meta|link)\b[^>]*data-rh="true"[^>]*>/gi;
  const matches = [...next.matchAll(helmetTagRegex)].map(m => m[0]);
  if (matches.length > 0) {
    next = next.replace(helmetTagRegex, "");
    const titleMatch = next.match(/<\/title>/i);
    if (titleMatch) {
      const insertIndex = titleMatch.index + titleMatch[0].length;
      next = next.slice(0, insertIndex) + "\n  " + matches.join("\n  ") + next.slice(insertIndex);
    } else {
      const headMatch = next.match(/<head\b[^>]*>/i);
      if (headMatch) {
        const headTag = headMatch[0];
        const insertIndex = next.indexOf(headTag) + headTag.length;
        next = next.slice(0, insertIndex) + "\n  " + matches.join("\n  ") + next.slice(insertIndex);
      }
    }
  }

  // Clean up consecutive blank lines in the head block
  next = next.replace(/<head\b[^>]*>([\s\S]*?)<\/head>/i, (match, headContent) => {
    const cleaned = headContent.replace(/(\r?\n\s*){2,}/g, "\n  ");
    return match.replace(headContent, cleaned);
  });

  return next;
}

async function waitForPageReady(page) {
  await page.waitForLoadState("domcontentloaded");
  await page.waitForFunction(
    () => {
      if (document.documentElement.getAttribute("data-prerender-ready") !== "true") {
        return false;
      }
      const text = (() => {
        const main = document.querySelector("main");
        if (main) return main.innerText?.replace(/\s+/g, " ").trim() ?? "";
        const promo = document.querySelector("#root .min-h-screen");
        return promo?.innerText?.replace(/\s+/g, " ").trim() ?? "";
      })();
      if (text.length < 80) return false;
      const spinner = document.querySelector("main .animate-spin");
      if (spinner && !/not found/i.test(text)) return false;
      return true;
    },
    { timeout: 90_000 }
  );
  await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => {});
  await page.waitForTimeout(500);
}

function setupApiInterception(context, apiCache) {
  const publicApi = apiCache.publicApi.replace(/\/$/, "");

  return context.route("**/*", async (route) => {
    const requestUrl = route.request().url();
    const resourceType = route.request().resourceType();

    if (
      resourceType === "script" &&
      /googletagmanager|google-analytics|doubleclick|googleadservices/i.test(requestUrl)
    ) {
      return route.abort();
    }

    if (!requestUrl.startsWith(publicApi)) {
      return route.continue();
    }

    const suffix = requestUrl.slice(publicApi.length).split("?")[0];

    try {
      if (suffix === "/products") {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: apiCache.products }),
        });
      }
      if (suffix === "/home-products") {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: apiCache.homeProducts }),
        });
      }
      if (suffix === "/blog-posts") {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: apiCache.posts }),
        });
      }
      if (suffix === "/categories") {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: apiCache.categories }),
        });
      }
      if (suffix === "/settings") {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: apiCache.settings }),
        });
      }

      const productSlugMatch = suffix.match(/^\/products\/slug\/(.+)$/);
      if (productSlugMatch) {
        const slug = decodeURIComponent(productSlugMatch[1]);
        const product = apiCache.productBySlug.get(slug) ?? null;
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: product }),
        });
      }

      const blogSlugMatch = suffix.match(/^\/blog-posts\/slug\/(.+)$/);
      if (blogSlugMatch) {
        const slug = decodeURIComponent(blogSlugMatch[1]);
        const post = apiCache.blogBySlug.get(slug) ?? null;
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: post }),
        });
      }
    } catch {
      // fall through
    }

    return route.continue();
  });
}

async function prerenderRoute(browser, origin, route, apiCache) {
  const context = await browser.newContext();
  await setupApiInterception(context, apiCache);
  const page = await context.newPage();
  page.setDefaultTimeout(90_000);

  try {
    const normalizedRoute = route === "/" ? "/" : (route.endsWith("/") ? route : `${route}/`);
    const url = `${origin}${normalizedRoute}`;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90_000 });
    await waitForPageReady(page);

    const html = cleanPrerenderedHtml(await page.content(), origin);
    const outPath = routeToHtmlPath(route);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, "utf8");

    const rootText = await page.locator("#root").innerText();
    const rootChars = rootText.replace(/\s+/g, " ").trim().length;
    return { route, outPath, rootChars };
  } finally {
    await context.close();
  }
}

async function runPool(browser, origin, routes, apiCache, concurrency) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < routes.length) {
      const current = routes[index];
      index += 1;
      try {
        const result = await prerenderRoute(browser, origin, current, apiCache);
        results.push(result);
        console.log(`[prerender] OK ${current} (${result.rootChars} chars in #root)`);
      } catch (error) {
        console.warn(`[prerender] FAIL ${current}: ${error.message}`);
        results.push({ route: current, error: error.message });
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, routes.length) }, () => worker())
  );
  return results;
}

async function main() {
  if (process.env.SKIP_PRERENDER === "1") {
    console.log("[prerender] skipped (SKIP_PRERENDER=1)");
    return;
  }

  loadEnvFiles();
  ensureSpaShell();

  console.log(`[prerender] prefetching API from ${getPublicApiUrl()}`);
  const apiCache = await prefetchPublicApi();
  const routes = await discoverRoutes(apiCache);
  console.log(`[prerender] ${routes.length} routes to render`);

  const { server, origin } = await createStaticServer();
  let browser;

  try {
    browser = await chromium.launch({ headless: true });
    const results = await runPool(browser, origin, routes, apiCache, 2);
    const failed = results.filter((r) => r.error);
    const succeeded = results.filter((r) => !r.error);

    console.log(`[prerender] done: ${succeeded.length} succeeded, ${failed.length} failed`);
    if (failed.length) {
      console.warn("[prerender] failed routes:", failed.map((f) => f.route).join(", "));
    }

    const home = succeeded.find((r) => r.route === "/");
    if (!home || home.rootChars < 500) {
      throw new Error("Homepage prerender missing or too small");
    }
    if (failed.length > Math.ceil(routes.length * 0.2)) {
      throw new Error(`Too many prerender failures (${failed.length}/${routes.length})`);
    }
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
}

main().catch((error) => {
  console.error("[prerender] fatal:", error);
  process.exit(1);
});
