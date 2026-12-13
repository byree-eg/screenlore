import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { TitleView } from "@/components/TitleView";

export const revalidate = 43200;

async function load(id: string) {
  const ref = id.startsWith("tvmaze-") ? id : `movie-${id}`;
  return catalog.getById(ref);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale, id } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  const item = await load(id);
  if (!item) return { title: dict.errors.notFoundTitle };
  return {
    title: `${item.title}${item.year ? ` (${item.year})` : ""}`,
    description: item.overview.slice(0, 180) || dict.site.description,
    alternates: { canonical: `/${locale}/movie/${id}` },
    openGraph: {
      type: "video.movie",
      title: item.title,
      description: item.overview.slice(0, 180),
      images: item.backdrop || item.poster ? [{ url: (item.backdrop ?? item.poster) as string }] : undefined,
    },
  };
}

export default async function MoviePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const item = await load(id);
  if (!item) notFound();
  const similar = await catalog.similar(item);
  return <TitleView item={item} similar={similar} locale={locale} dict={dict} />;
}
