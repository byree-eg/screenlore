"use client";

import { useLocalState } from "@/lib/client/storage";
import type { MediaItem } from "@/lib/types";

export function WatchlistButton({
  item,
  addLabel,
  addedLabel,
}: {
  item: MediaItem;
  addLabel: string;
  addedLabel: string;
}) {
  const { state, toggleWatchlist } = useLocalState();
  const inList = state.watchlist.includes(item.id);

  return (
    <button
      type="button"
      onClick={() => toggleWatchlist(item)}
      className={inList ? "btn-primary !py-2 text-sm" : "btn-ghost !py-2 text-sm"}
      aria-pressed={inList}
    >
      {inList ? addedLabel : addLabel}
    </button>
  );
}
