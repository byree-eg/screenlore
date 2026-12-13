"use client";

import { useMemo } from "react";
import { useLocalState } from "@/lib/client/storage";
import { MediaRow } from "@/components/MediaRow";
import type { Locale } from "@/lib/i18n/config";
import type { MediaItem } from "@/lib/types";

export function ContinueExploring({ locale, title }: { locale: Locale; title: string }) {
  const { state } = useLocalState();

  const items = useMemo(() => {
    const ids = [...state.history, ...state.watchlist];
    const seen = new Set<string>();
    const unique: MediaItem[] = [];
    for (const id of ids) {
      if (seen.has(id)) continue;
      const item = state.saved[id];
      if (item) {
        seen.add(id);
        unique.push(item);
      }
    }
    return unique.slice(0, 12);
  }, [state.history, state.watchlist, state.saved]);

  if (!items.length) return null;
  return <MediaRow title={title} items={items} locale={locale} />;
}
