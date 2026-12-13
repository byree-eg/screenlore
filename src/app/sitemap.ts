import type { MetadataRoute } from "next";
import { COLLECTIONS } from "@/lib/collections";
import { MOODS } from "@/lib/moods";
import { SEO_PAGES } from "@/lib/seo-pages";
import { LOCALES } from "@/lib/i18n/config";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths = ["", "/find", "/tonight", "/discover", "/collections", "/compare", "/privacy"];
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const path of paths) {
      entries.push({
        url: `${SITE.url}/${locale}${path}`,
        lastModified: now,
        changeFrequency: path === "" ? "hourly" : "weekly",
        priority: path === "" ? 1 : 0.7,
        alternates: { languages: { en: `${SITE.url}/en${path}`, ar: `${SITE.url}/ar${path}` } },
      });
    }
    for (const collection of COLLECTIONS) {
      entries.push({
        url: `${SITE.url}/${locale}/collections/${collection.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
    for (const page of SEO_PAGES) {
      entries.push({
        url: `${SITE.url}/${locale}/${page.kind}/${page.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.75,
        alternates: { languages: { en: `${SITE.url}/en/${page.kind}/${page.slug}`, ar: `${SITE.url}/ar/${page.kind}/${page.slug}` } },
      });
    }
    for (const mood of MOODS) {
      entries.push({
        url: `${SITE.url}/${locale}/mood/${mood.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.6,
      });
    }
  }

  return entries;
}
