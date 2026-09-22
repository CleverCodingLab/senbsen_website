import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const distDir = path.join(root, "dist");
const indexPath = path.join(distDir, "index.html");
const pageSeoPath = path.join(root, "src", "config", "pageSeo.ts");
const seoDefaultsPath = path.join(root, "src", "config", "seo.ts");

const ROUTES = ["products", "blog", "contact", "bundlePackage"];

function decodeStringLiteral(value) {
  return value.replace(/\\(["'\\nrt])/g, (_, ch) => {
    if (ch === "n") return "\n";
    if (ch === "r") return "\r";
    if (ch === "t") return "\t";
    return ch;
  });
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function readConst(source, name) {
  const match = source.match(new RegExp(`export\\s+const\\s+${name}\\s*=\\s*["']([\\s\\S]*?)["'];`));
  if (!match) {
    throw new Error(`Could not find ${name} in seo.ts`);
  }
  return decodeStringLiteral(match[1]);
}

function readPageBlock(source, key) {
  const match = source.match(new RegExp(`\\b${key}:\\s*\\{([\\s\\S]*?)\\n\\s*\\},`));
  if (!match) {
    throw new Error(`Could not find PAGE_SEO.${key}`);
  }
  return match[1];
}

function readField(block, field, fallbacks) {
  const literal = block.match(new RegExp(`\\b${field}:\\s*["']([\\s\\S]*?)["']\\s*,`));
  if (literal) return decodeStringLiteral(literal[1]);

  const symbol = block.match(new RegExp(`\\b${field}:\\s*([A-Z0-9_]+)\\s*,`));
  if (symbol && fallbacks[symbol[1]]) return fallbacks[symbol[1]];

  return undefined;
}

function removeTag(html, pattern) {
  return html.replace(pattern, "");
}

function upsertHeadSeo(html, seo) {
  let next = html;
  const title = escapeHtml(seo.title);
  const description = escapeHtml(seo.description);
  const canonical = escapeHtml(seo.canonicalUrl);
  const ogImage = "https://senbsen.in/fav-icon.png";

  next = next.replace(/<title(?:\s[^>]*)?>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  next = removeTag(next, /<meta\s+[^>]*name=["']description["'][^>]*>\s*/i);
  next = removeTag(next, /<link\s+[^>]*rel=["']canonical["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*property=["']og:site_name["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*property=["']og:title["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*property=["']og:description["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*property=["']og:url["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*property=["']og:type["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*property=["']og:image["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*property=["']og:locale["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*name=["']twitter:card["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*name=["']twitter:site["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*name=["']twitter:title["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*name=["']twitter:description["'][^>]*>\s*/i);
  next = removeTag(next, /<meta\s+[^>]*name=["']twitter:image["'][^>]*>\s*/i);

  const tags = [
    `<meta name="description" content="${description}" data-rh="true" />`,
    `<link rel="canonical" href="${canonical}" data-rh="true" />`,
    `<meta property="og:site_name" content="Senbsen" data-rh="true" />`,
    `<meta property="og:title" content="${title}" data-rh="true" />`,
    `<meta property="og:description" content="${description}" data-rh="true" />`,
    `<meta property="og:url" content="${canonical}" data-rh="true" />`,
    `<meta property="og:type" content="website" data-rh="true" />`,
    `<meta property="og:image" content="${ogImage}" data-rh="true" />`,
    `<meta property="og:locale" content="en_IN" data-rh="true" />`,
    `<meta name="twitter:card" content="summary_large_image" data-rh="true" />`,
    `<meta name="twitter:site" content="@senbsenindia" data-rh="true" />`,
    `<meta name="twitter:title" content="${title}" data-rh="true" />`,
    `<meta name="twitter:description" content="${description}" data-rh="true" />`,
    `<meta name="twitter:image" content="${ogImage}" data-rh="true" />`,
  ].join("\n  ");

  return next.replace(/<\/title>/i, `</title>\n  ${tags}`);
}

function main() {
  if (!fs.existsSync(indexPath)) {
    throw new Error("dist/index.html does not exist. Run vite build first.");
  }

  const baseHtml = fs.readFileSync(indexPath, "utf8");
  const pageSeoSource = fs.readFileSync(pageSeoPath, "utf8");
  const seoDefaultsSource = fs.readFileSync(seoDefaultsPath, "utf8");
  const siteOrigin = "https://senbsen.in";
  const fallbacks = {
    SITE_DEFAULT_DOCUMENT_TITLE: readConst(seoDefaultsSource, "SITE_DEFAULT_DOCUMENT_TITLE"),
    SITE_DEFAULT_META_DESCRIPTION: readConst(seoDefaultsSource, "SITE_DEFAULT_META_DESCRIPTION"),
    SITE_HOME_CANONICAL_URL: `${siteOrigin}/`,
  };

  for (const key of ROUTES) {
    const block = readPageBlock(pageSeoSource, key);
    const routePath = readField(block, "path", fallbacks);
    const title = readField(block, "title", fallbacks);
    const description = readField(block, "description", fallbacks);
    const normalizedRoutePath = routePath === "/" ? "/" : (routePath.endsWith("/") ? routePath : `${routePath}/`);
    const canonicalUrl = readField(block, "canonicalUrl", fallbacks) ?? `${siteOrigin}${normalizedRoutePath}`;

    if (!routePath || !title || !description) {
      throw new Error(`PAGE_SEO.${key} must include title, description, and path`);
    }

    const html = upsertHeadSeo(baseHtml, { title, description, canonicalUrl });
    const outDir = path.join(distDir, routePath.replace(/^\/+|\/+$/g, ""));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
  }

  console.log(`[generate-route-html] wrote ${ROUTES.length} route HTML files`);
}

main();
