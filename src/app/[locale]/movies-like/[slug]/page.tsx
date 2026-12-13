import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoList, itemListJsonLd } from "@/components/SeoList";
import { SEO_PAGES, findSeoPage } from "@/lib/seo-pages";
import { catalog } from "@/lib/catalog";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export function generateStaticParams() {
  return SEO_PAGES.filter((page) => page.kind === "movies-like").map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = findSeoPage("movies-like", slug);
  if (!page || !isLocale(locale)) return {};
  const copy = locale === "ar" ? page.ar : page.en;
  const path = `/${locale}/movies-like/${slug}`;
  return {
    title: copy.title,
    description: copy.intro,
    alternates: {
      canonical: `${SITE.url}${path}`,
      languages: { en: `${SITE.url}/en/movies-like/${slug}`, ar: `${SITE.url}/ar/movies-like/${slug}` },
    },
    openGraph: { title: copy.title, description: copy.intro, url: `${SITE.url}${path}` },
  };
}

export default async function MoviesLikePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const page = findSeoPage("movies-like", slug);
  if (!page || !page.seed) notFound();
  const copy = (locale as Locale) === "ar" ? page.ar : page.en;

  const found = await catalog.search(page.seed, 1).catch(() => ({ items: [], page: 1, totalPages: 1 }));
  const seed = found.items[0];
  const [similar, extra] = await Promise.all([
    seed ? catalog.similar(seed).catch(() => []) : Promise.resolve([]),
    catalog
      .discover({ type: "movie", genre: "science-fiction", sort: "rating", minRating: 7 })
      .catch(() => ({ items: [], page: 1, totalPages: 1 })),
  ]);
  const seen = new Set<string>();
  const items = [...similar, ...extra.items]
    .filter((item) => {
      const key = `${item.source}-${item.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 20);

  const url = `${SITE.url}/${locale}/movies-like/${slug}`;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd(items, copy.heading, url)) }} />
      <SeoList
        items={items}
        locale={locale as Locale}
        heading={copy.heading}
        intro={copy.intro}
        emptyNote={
          (locale as Locale) === "ar" ? "مفيش عناوين مطابقة في الكاتالوج دلوقتي." : "No matching titles in the catalogue right now."
        }
      />
    </>
  );
}
