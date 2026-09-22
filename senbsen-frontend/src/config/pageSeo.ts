/**
 * Central SEO copy per route. Edit titles/descriptions/canonicals here only.
 *
 * - `path`: used to build canonical as `${getSiteUrl()}${path}` when `canonicalUrl` is omitted.
 * - `canonicalUrl`: optional full URL override (e.g. homepage).
 */
import type { BlogPost } from "@/data/blogPosts";
import type { Product } from "@/data/mockData";
import {
  SITE_DEFAULT_DOCUMENT_TITLE,
  SITE_DEFAULT_META_DESCRIPTION,
  SITE_HOME_CANONICAL_URL,
} from "@/config/seo";
import { stripHtml } from "@/lib/richText";

export type PageSeoFields = {
  title: string;
  description: string;
  path?: string;
  /** Full URL; omit to derive from `path` + site origin */
  canonicalUrl?: string;
  /** Homepage: canonical lives in index.html only — do not inject a second via Helmet */
  skipCanonical?: boolean;
  verbatimTitle?: boolean;
  noindex?: boolean;
};

/** Public marketing & listing pages */
export const PAGE_SEO = {
  home: {
    title: SITE_DEFAULT_DOCUMENT_TITLE,
    description: SITE_DEFAULT_META_DESCRIPTION,
    path: "/",
    canonicalUrl: SITE_HOME_CANONICAL_URL,
    skipCanonical: false,
    verbatimTitle: true,
  },
  products: {
    title: "Panel Saw Machine Manufacturer in India | Sliding Table Saw – SENBSEN",
    description:
      "Buy high-precision panel saw machines in India from SENBSEN. Our sliding table panel saw machines deliver accurate wood cutting for modular furniture and woodworking industries.",
    path: "/products/",
  },
  blog: {
    title: "Woodworking Machinery Blogs | CNC Router & Panel Saw Guides – SENBSEN",
    description:
      "Read the latest blogs on woodworking machinery, CNC routers, panel saw machines, edge banding machines, modular furniture production, and woodworking industry trends.",
    path: "/blog/",
  },
  contact: {
    title: "Contact SENBSEN | Woodworking Machinery Manufacturer in India",
    description:
      "Contact SENBSEN for panel saw machines, edge banding machines, CNC routers, and woodworking machinery solutions. Get expert support, pricing, and machine consultation.",
    path: "/contact/",
  },
  /** Route: `/bundle-package` (PromotionalPage) */
  bundlePackage: {
    title: "Modular Furniture Machinery Package | Complete Woodworking Setup – SENBSEN",
    description:
      "Discover SENBSEN woodworking machinery bundle packages including panel saw, edge banding machine, CNC router, and drilling machines for modular furniture manufacturing.",
    path: "/bundle-package/",
  },
  /** Route: `/videos` (Videos) */
  videos: {
    title: "Woodworking Machinery Videos | CNC & Panel Saw Demos – SENBSEN",
    description:
      "Watch our woodworking machines in action. High-performance CNC routers, sliding table panel saws, and edge banding machine demonstration videos.",
    path: "/videos/",
  },
} as const satisfies Record<string, PageSeoFields>;

/** Fallback when a product has no short/full description in meta */
export const PRODUCT_DETAIL_FALLBACK_DESCRIPTION = SITE_DEFAULT_META_DESCRIPTION;

/** Noindex / utility screens */
export const NOINDEX_SEO = {
  thankYou: {
    title: "Thank You",
    description: "Thank you for reaching out to Senbsen.",
    path: "/thank-you/",
    noindex: true,
  },
  notFound: {
    title: "404 - Page not found",
    description: "The page you requested could not be found.",
    noindex: true,
  },
  adminLogin: {
    title: "Admin Login",
    description: "Administrator sign-in for the Senbsen site.",
    path: "/admin/login",
    noindex: true,
  },
  blogLoading: {
    title: "Blog",
    description: "Loading article…",
    path: "/blog/",
    noindex: true,
  },
  blogNotFound: {
    title: "Article Not Found",
    description: "This article could not be found.",
    noindex: true,
  },
  productLoading: {
    title: "Product",
    description: "Loading product…",
    path: "/products/",
    noindex: true,
  },
  productNotFound: {
    title: "Product Not Found",
    description: "This product could not be found.",
    path: "/products/",
    noindex: true,
  },
} as const satisfies Record<string, PageSeoFields>;

/** Admin shell: canonical path must match current URL */
export function seoAdminLayout(pathname: string): PageSeoFields {
  return {
    title: "Admin",
    description: "Senbsen administration.",
    path: pathname,
    noindex: true,
  };
}

export function buildBlogPostSeo(post: BlogPost): PageSeoFields {
  return {
    title: post.title,
    description: post.excerpt || SITE_DEFAULT_META_DESCRIPTION,
    path: `/blog/${post.slug}/`,
  };
}

export function buildProductDetailSeo(product: Product): PageSeoFields {
  const fullDescPlain = product.fullDescription
    ? stripHtml(product.fullDescription)
    : '';
  return {
    title: product.name,
    description:
      product.shortDescription ||
      fullDescPlain ||
      PRODUCT_DETAIL_FALLBACK_DESCRIPTION,
    path: `/products/${product.slug}/`,
  };
}
