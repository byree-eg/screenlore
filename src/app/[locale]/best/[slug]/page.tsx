import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoList, itemListJsonLd } from "@/components/SeoList";
import { SEO_PAGES, findSeoPage } from "@/lib/seo-pages";
import { catalog } from "@/lib/catalog";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export function generateStaticParams() {
  return SEO_PAGES.filter((page) => page.kind === "best").map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = findSeoPage("best", slug);
  if (!page || !isLocale(locale)) return {};
  const copy = locale === "ar" ? page.ar : page.en;
  const path = `/${locale}/best/${slug}`;
  return {
    title: copy.title,
    description: copy.intro,
    alternates: {
      canonical: `${SITE.url}${path}`,
      languages: { en: `${SITE.url}/en/best/${slug}`, ar: `${SITE.url}/ar/best/${slug}` },
    },
    openGraph: { title: copy.title, description: copy.intro, url: `${SITE.url}${path}` },
  };
}

export default async function BestPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const page = findSeoPage("best", slug);
  if (!page || !page.filters) notFound();
  const copy = (locale as Locale) === "ar" ? page.ar : page.en;
  const result = await catalog.discover({ ...page.filters, page: 1 }).catch(() => ({ items: [], page: 1, totalPages: 1 }));
  const url = `${SITE.url}/${locale}/best/${slug}`;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd(result.items, copy.heading, url)) }} />
      <SeoList
        items={result.items}
        locale={locale as Locale}
        heading={copy.heading}
        intro={copy.intro}
        emptyNote={
          (locale as Locale) === "ar"
            ? "مفيش عناوين مطابقة في الكاتالوج دلوقتي. القائمة بتتحدث لوحدها لما البيانات تتغير."
            : "No matching titles in the catalogue right now. This list updates itself as the data changes."
        }
      />
    </>
  );
}
