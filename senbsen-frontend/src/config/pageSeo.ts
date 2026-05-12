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

export type PageSeoFields = {
  title: string;
  description: string;
  path?: string;
  /** Full URL; omit to derive from `path` + site origin */
  canonicalUrl?: string;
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
    verbatimTitle: true,
  },
  products: {
    title: "Products | Senbsen Woodworking Machinery",
    description:
      "Explore Senbsen’s range of advanced woodworking machines. Browse categories, compare features, and find the right solution for your production needs.",
    path: "/products",
  },
  blog: {
    title: "Blog",
    description:
      "Company updates, product highlights, and industry insights from Senbsen — woodworking machinery and manufacturing in India.",
    path: "/blog",
  },
  contact: {
    title: "Contact",
    description:
      "Contact Senbsen for machine inquiries, service support, and product details. We respond quickly to help you choose the right solution.",
    path: "/contact",
  },
  /** Route: `/bundle-package` (PromotionalPage) */
  bundlePackage: {
    title: "Bundle Package",
    description:
      "Explore Senbsen’s bundle package for woodworking machines. Get complete solutions and request details from our team.",
    path: "/bundle-package",
  },

} as const satisfies Record<string, PageSeoFields>;

/** Fallback when a product has no short/full description in meta */
export const PRODUCT_DETAIL_FALLBACK_DESCRIPTION = SITE_DEFAULT_META_DESCRIPTION;

/** Noindex / utility screens */
export const NOINDEX_SEO = {
  thankYou: {
    title: "Thank You",
    description: "Thank you for reaching out to Senbsen.",
    path: "/thank-you",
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
    path: "/blog",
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
    path: "/products",
    noindex: true,
  },
  productNotFound: {
    title: "Product Not Found",
    description: "This product could not be found.",
    path: "/products",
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
    path: `/blog/${post.slug}`,
  };
}

export function buildProductDetailSeo(product: Product): PageSeoFields {
  return {
    title: product.name,
    description:
      product.shortDescription || product.fullDescription || PRODUCT_DETAIL_FALLBACK_DESCRIPTION,
    path: `/products/${product.slug}`,
  };
}
