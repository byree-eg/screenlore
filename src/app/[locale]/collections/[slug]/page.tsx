import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { collectionBySlug, COLLECTIONS } from "@/lib/collections";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { MediaCard } from "@/components/MediaCard";
import type { MediaItem } from "@/lib/types";

export const revalidate = 3600;

export async function generateStaticParams() {
  return COLLECTIONS.flatMap((collection) => [
    { locale: "en", slug: collection.slug },
    { locale: "ar", slug: collection.slug },
  ]);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);
  const collection = collectionBySlug(slug);
  if (!collection) return { title: dict.errors.notFoundTitle };
  return {
    title: collection.title[locale],
    description: collection.description[locale],
    alternates: { canonical: `/${locale}/collections/${slug}` },
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const collection = collectionBySlug(slug);
  if (!collection) notFound();

  let items: MediaItem[] = [];

  if (collection.seedTitle) {
    const seed = (await catalog.search(collection.seedTitle)).items[0];
    if (seed) items = await catalog.similar(seed);
  } else {
    const page = await catalog.discover({
      type: collection.type,
      genre: collection.genre,
      minRating: collection.minRating,
      sort: collection.sort,
      page: collection.page ?? 1,
    });
    items = collection.popularityBelow
      ? page.items.filter((item) => (item.popularity ?? 0) < collection.popularityBelow!)
      : page.items;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">{collection.title[locale]}</h1>
      <p className="mt-1 text-sm text-mist">{collection.description[locale]}</p>
      {items.length ? (
        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item) => (
            <MediaCard key={item.id} item={item} locale={locale} />
          ))}
        </div>
      ) : (
        <p className="mt-6 text-sm text-mist">{dict.discover.empty}</p>
      )}
    </div>
  );
}
