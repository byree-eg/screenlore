import Link from "next/link";
import { MediaCard } from "@/components/MediaCard";
import type { Locale } from "@/lib/i18n/config";
import type { MediaItem } from "@/lib/types";

export function SeoList({
  items,
  locale,
  heading,
  intro,
  emptyNote,
}: {
  items: MediaItem[];
  locale: Locale;
  heading: string;
  intro: string;
  emptyNote: string;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-cream sm:text-4xl">{heading}</h1>
      <p className="mt-3 max-w-2xl text-sm text-mist">{intro}</p>
      {items.length ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item) => (
            <MediaCard key={`${item.source}-${item.id}`} item={item} locale={locale} />
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-xl border border-line bg-panel p-5 text-sm text-mist">{emptyNote}</p>
      )}
      <p className="mt-10 text-xs text-mist">
        <Link href={`/${locale}`} className="underline decoration-line underline-offset-4 hover:text-cream">
          {locale === "ar" ? "كل الأفلام والمسلسلات" : "Browse everything"}
        </Link>
      </p>
    </div>
  );
}

export function itemListJsonLd(items: MediaItem[], heading: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: heading,
    url,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 20).map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": item.type === "movie" ? "Movie" : "TVSeries",
        name: item.title,
        ...(typeof item.rating === "number"
          ? { aggregateRating: { "@type": "AggregateRating", ratingValue: item.rating, bestRating: 10, ratingCount: 1 } }
          : {}),
      },
    })),
  };
}
