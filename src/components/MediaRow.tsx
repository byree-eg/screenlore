import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { MediaItem, ScoredItem } from "@/lib/types";
import { MediaCard } from "@/components/MediaCard";

export function MediaRow({
  title,
  items,
  locale,
  seeAllHref,
  seeAllLabel,
  scored,
  emptyHint,
}: {
  title: string;
  items?: MediaItem[];
  locale: Locale;
  seeAllHref?: string;
  seeAllLabel?: string;
  scored?: ScoredItem[];
  emptyHint?: string;
}) {
  const cards = scored ?? (items ?? []).map((item) => ({ item, compatibility: undefined as number | undefined }));
  if (!cards.length) {
    if (!emptyHint) return null;
    return (
      <section className="mt-10">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-mist">{emptyHint}</p>
      </section>
    );
  }

  return (
    <section className="mt-10">
      <div className="mb-3 flex items-end justify-between gap-4">
        <h2 className="text-lg font-semibold sm:text-xl">{title}</h2>
        {seeAllHref && seeAllLabel ? (
          <Link href={seeAllHref} className="text-sm text-mist hover:text-gold">
            {seeAllLabel}
          </Link>
        ) : null}
      </div>
      <div className="row-scroll">
        {cards.map((entry) => (
          <MediaCard key={entry.item.id} item={entry.item} locale={locale} compatibility={entry.compatibility} />
        ))}
      </div>
    </section>
  );
}
