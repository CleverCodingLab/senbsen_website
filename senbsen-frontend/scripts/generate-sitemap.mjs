import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const distDir = path.join(root, "dist");
const siteOrigin = "https://senbsen.in";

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
  if (!fs.existsSync(filePath)) return [];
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

async function fetchWebsiteData() {
  const publicApi = getPublicApiUrl();
  const t = Date.now();
  const [products, posts] = await Promise.all([
    fetchJson(`${publicApi}/products?t=${t}`).catch(() => []),
    fetchJson(`${publicApi}/blog-posts?t=${t}`).catch(() => []),
  ]);

  let productList = Array.isArray(products) ? products : [];
  let postList = Array.isArray(posts) ? posts : [];

  if (!productList.length) {
    console.warn("[generate-sitemap] No products from API; using fallback mockData");
    const mockProductSlugs = extractSlugsFromTsExport(path.join(root, "src/data/mockData.ts"), "products");
    productList = mockProductSlugs.map((slug) => ({ slug }));
  }

  if (!postList.length) {
    console.warn("[generate-sitemap] No blog posts from API; using fallback mockData");
    const mockBlogSlugs = extractSlugsFromTsExport(path.join(root, "src/data/blogPosts.ts"), "blogPosts");
    postList = mockBlogSlugs.map((slug) => ({ slug }));
  }

  return { products: productList, posts: postList };
}

function formatDate(dateValue) {
  if (!dateValue) return new Date().toISOString().split("T")[0];
  try {
    const parsed = new Date(dateValue);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split("T")[0];
    }
  } catch {
    // fallback
  }
  return new Date().toISOString().split("T")[0];
}

async function generateSitemap() {
  loadEnvFiles();
  const { products, posts } = await fetchWebsiteData();

  const staticPages = [
    { path: "/", priority: "1.0", changefreq: "weekly" },
    { path: "/products/", priority: "0.9", changefreq: "weekly" },
    { path: "/blog/", priority: "0.9", changefreq: "weekly" },
    { path: "/contact/", priority: "0.8", changefreq: "monthly" },
    { path: "/bundle-package/", priority: "0.8", changefreq: "monthly" },
  ];

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  for (const page of staticPages) {
    lines.push("  <url>");
    lines.push(`    <loc>${siteOrigin}${page.path}</loc>`);
    lines.push(`    <changefreq>${page.changefreq}</changefreq>`);
    lines.push(`    <priority>${page.priority}</priority>`);
    lines.push("  </url>");
  }

  for (const product of products) {
    if (!product?.slug) continue;
    lines.push("  <url>");
    lines.push(`    <loc>${siteOrigin}/products/${encodeURIComponent(product.slug)}/</loc>`);
    if (product.updatedAt) {
      lines.push(`    <lastmod>${formatDate(product.updatedAt)}</lastmod>`);
    }
    lines.push("    <changefreq>weekly</changefreq>");
    lines.push("    <priority>0.8</priority>");
    lines.push("  </url>");
  }

  for (const post of posts) {
    if (!post?.slug) continue;
    lines.push("  <url>");
    lines.push(`    <loc>${siteOrigin}/blog/${encodeURIComponent(post.slug)}/</loc>`);
    if (post.updatedAt || post.createdAt) {
      lines.push(`    <lastmod>${formatDate(post.updatedAt || post.createdAt)}</lastmod>`);
    }
    lines.push("    <changefreq>weekly</changefreq>");
    lines.push("    <priority>0.7</priority>");
    lines.push("  </url>");
  }

  lines.push("</urlset>");
  lines.push("");

  const sitemapContent = lines.join("\n");

  // Write to public/sitemap.xml
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, "sitemap.xml"), sitemapContent, "utf8");
  console.log(`[generate-sitemap] Wrote ${products.length} products and ${posts.length} blog posts to public/sitemap.xml`);

  // Also write to dist/sitemap.xml if dist exists
  if (fs.existsSync(distDir)) {
    fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapContent, "utf8");
    console.log(`[generate-sitemap] Updated dist/sitemap.xml`);
  }
}

generateSitemap().catch((err) => {
  console.error("[generate-sitemap] Error:", err);
  process.exit(1);
});
