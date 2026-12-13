import type { Locale } from "@/lib/i18n/config";
import type { ScoredItem } from "@/lib/types";
import { MediaCard } from "@/components/MediaCard";
import { ScoreBar } from "@/components/ScoreBar";

export function ScoredGrid({
  entries,
  locale,
  compatibilityLabel,
}: {
  entries: ScoredItem[];
  locale: Locale;
  compatibilityLabel: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {entries.map((entry) => (
        <div key={entry.item.id} className="fade-up">
          <MediaCard item={entry.item} locale={locale} compatibility={entry.compatibility} />
          <div className="mt-2">
            <ScoreBar value={entry.compatibility} label={compatibilityLabel} />
          </div>
          {entry.reasons.length ? (
            <ul className="mt-2 space-y-1 text-[11px] leading-snug text-mist">
              {entry.reasons.slice(0, 3).map((reason) => (
                <li key={reason}>· {reason}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </div>
  );
}
