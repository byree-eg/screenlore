import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const SITE = {
  name: "Ririi Movies",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  region: process.env.TMDB_REGION || "EG",
  twitter: "",
};

export function absoluteUrl(path = "/"): string {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export function localeUrl(locale: Locale, path = "/"): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return absoluteUrl(`/${locale}${clean}`);
}

export function metadataFor(locale: Locale) {
  const dict = getDictionary(locale ?? DEFAULT_LOCALE);
  return {
    title: { default: `${dict.site.name} — ${dict.site.tagline}`, template: `%s · ${dict.site.name}` },
    description: dict.site.description,
  };
}
