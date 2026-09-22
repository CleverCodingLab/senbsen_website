import { Helmet } from "react-helmet-async";
import {
  SITE_DEFAULT_META_DESCRIPTION,
  SITE_OG_BRAND_NAME,
  TWITTER_SITE,
  getDefaultOgImageUrl,
  getSiteUrl,
  resolveAbsoluteMediaUrl,
} from "@/config/seo";

type SeoProps = {
  title: string;
  description?: string;
  /**
   * Pathname starting with "/". Example: "/products"
   * If omitted, canonical is derived from the current location at runtime.
   */
  path?: string;
  /**
   * Full canonical URL override. Example: "https://example.com/products"
   */
  canonicalUrl?: string;
  /**
   * If true, search engines should not index this page.
   */
  noindex?: boolean;
  /**
   * OpenGraph image URL (absolute preferred).
   */
  image?: string;
  /**
   * OpenGraph type. Defaults to "website".
   */
  ogType?: "website" | "article";
  /**
   * Deprecated: titles are always used exactly as provided.
   */
  verbatimTitle?: boolean;
  /** <meta name="author"> — defaults to `SITE_OG_BRAND_NAME` from config */
  author?: string;
  /** Extra JSON-LD objects injected into <head> */
  structuredData?: Record<string, unknown>[];
  /**
   * When true, omit `<link rel="canonical">` (e.g. homepage uses index.html static tag).
   * og:url still uses the resolved canonical URL when available.
   */
  skipCanonical?: boolean;
};

const normalizeCanonicalPath = (rawPath: string): string => {
  if (!rawPath || rawPath === "/") return "/";
  const [pathname, search] = rawPath.split("?");
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return search ? `${normalized}?${search}` : normalized;
};

const resolveCanonical = (props: Pick<SeoProps, "canonicalUrl" | "path">) => {
  if (props.canonicalUrl) return props.canonicalUrl;
  const siteUrl = getSiteUrl();
  if (!siteUrl) return undefined;

  if (props.path) return `${siteUrl}${normalizeCanonicalPath(props.path)}`;
  if (typeof window !== "undefined") {
    const fullPath = `${window.location.pathname}${window.location.search}`;
    return `${siteUrl}${normalizeCanonicalPath(fullPath)}`;
  }
  return `${siteUrl}/`;
};

export function Seo({
  title,
  description = SITE_DEFAULT_META_DESCRIPTION,
  canonicalUrl,
  path,
  noindex,
  image,
  ogType = "website",
  author = SITE_OG_BRAND_NAME,
  structuredData,
  skipCanonical = false,
}: SeoProps) {
  const fullTitle = title;
  const canonical = resolveCanonical({ canonicalUrl, path });

  const robots = noindex ? "noindex,nofollow" : "index,follow";

  const ogImage = resolveAbsoluteMediaUrl(image) ?? getDefaultOgImageUrl();
  const twitterCard = ogImage ? "summary_large_image" : "summary";

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="author" content={author} />

      <meta name="robots" content={robots} />
      {canonical && !skipCanonical ? <link rel="canonical" href={canonical} /> : null}

      <meta property="og:site_name" content={SITE_OG_BRAND_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {canonical ? <meta property="og:url" content={canonical} /> : null}
      <meta property="og:type" content={ogType} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content="en_IN" />

      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:site" content={TWITTER_SITE} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {structuredData?.map((obj, i) => (
        <script
          key={`ld-${i}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(obj) }}
        />
      ))}
    </Helmet>
  );
}
