"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { hydrate, useLocalState } from "@/lib/client/storage";
import { MediaCard } from "@/components/MediaCard";
import { IconCheck, IconThumbDown, IconThumbUp } from "@/components/icons";
import type { Locale } from "@/lib/i18n/config";
import type { MediaItem } from "@/lib/types";

const LABEL_ICONS = { like: IconThumbUp, dislike: IconThumbDown, seen: IconCheck } as const;

export function WatchlistClient({ locale, empty }: { locale: Locale; empty: string }) {
  const { state, update } = useLocalState();

  useEffect(() => {
    hydrate();
  }, []);

  const items = useMemo(
    () => state.watchlist.map((id) => state.saved[id]).filter((item): item is MediaItem => Boolean(item)),
    [state.watchlist, state.saved],
  );

  if (!items.length) return <p className="text-sm text-mist">{empty}</p>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => (
          <div key={item.id}>
            <MediaCard item={item} locale={locale} />
            <div className="mt-2 flex gap-1">
              {(["like", "dislike", "seen"] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => {
                    const feedback = { ...state.feedback };
                    if (feedback[item.id] === kind) delete feedback[item.id];
                    else feedback[item.id] = kind;
                    update({ feedback });
                  }}
                  aria-pressed={state.feedback[item.id] === kind}
                  className={`rounded-lg border px-2 py-1 text-xs ${
                    state.feedback[item.id] === kind ? "border-gold bg-gold/10 text-cream" : "border-line text-mist hover:text-cream"
                  }`}
                >
                  <LabelIcon kind={kind} />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-mist">
        <Link href={`/${locale}/tonight`} className="underline decoration-line underline-offset-4 hover:text-cream">
          {locale === "ar" ? "جرّب اختيار الليلة بالذوق ده" : "Try tonight's pick with this taste"}
        </Link>
      </p>
    </div>
  );
}

function LabelIcon({ kind }: { kind: "like" | "dislike" | "seen" }) {
  const Icon = LABEL_ICONS[kind];
  return <Icon className="h-3.5 w-3.5" />;
}
