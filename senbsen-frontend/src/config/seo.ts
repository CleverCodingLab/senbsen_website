/** Production origin for canonicals and OG URLs when env / window are unset (e.g. prerender). */
export const SITE_CANONICAL_ORIGIN = "https://senbsen.in";

/** Official YouTube channel — used in footer, JSON-LD sameAs, and admin defaults. */
export const SITE_YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@Senbsen";

/** Default document title — edit here only; use with `verbatimTitle` on `<Seo />`. */
export const SITE_DEFAULT_DOCUMENT_TITLE =
  "Wood Cutting Machine Manufacturer India | panel saw machine";

/** Default meta description — edit here only. */
export const SITE_DEFAULT_META_DESCRIPTION =
  "Buy high-performance wood cutting machines in India. Senbsen offers CNC machines, panel saws &amp; woodworking solutions for furniture industries.";

/** Homepage self-referencing canonical. */
export const SITE_HOME_CANONICAL_URL = `${SITE_CANONICAL_ORIGIN}/`;

/** Shown in og:site_name and default meta author unless a page overrides. */
export const SITE_OG_BRAND_NAME = "Senbsen";

/** Legacy suffix brand for routes that use short `title` + “| Brand” in `<Seo />`. */
export const SITE_BRAND = "Senbsen";

export const TWITTER_SITE = "@senbsenindia";

export function getSiteUrl(): string {
  const envUrl = import.meta.env.VITE_SITE_URL as string | undefined;
  if (typeof envUrl === "string" && envUrl.trim()) return envUrl.replace(/\/+$/, "");
  if (typeof window !== "undefined" && window.location?.origin) {
    const origin = window.location.origin;
    if (origin.includes("localhost") || origin.includes("127.0.0.1") || origin.includes("::1")) {
      return SITE_CANONICAL_ORIGIN.replace(/\/+$/, "");
    }
    return origin.replace(/\/+$/, "");
  }
  return SITE_CANONICAL_ORIGIN.replace(/\/+$/, "");
}

export function getDefaultOgImageUrl(): string {
  const base = getSiteUrl();
  return base ? `${base}/fav-icon.png` : "/fav-icon.png";
}

/** Turn relative asset paths or same-origin paths into absolute URLs for OG/Twitter. */
export function resolveAbsoluteMediaUrl(href: string | undefined): string | undefined {
  if (!href || typeof href !== "string") return undefined;
  const trimmed = href.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const base = getSiteUrl();
  if (!base) return trimmed;
  const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${base}${path}`;
}
