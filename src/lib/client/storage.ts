"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { MediaItem, TasteProfile } from "@/lib/types";

const KEY = "screenlore.v1";
const EVENT = "screenlore:state";

export interface LocalState {
  profile: TasteProfile | null;
  watchlist: string[];
  saved: Record<string, MediaItem>;
  feedback: Record<string, "like" | "dislike" | "seen">;
  history: string[];
}

const EMPTY: LocalState = { profile: null, watchlist: [], saved: {}, feedback: {}, history: [] };

export function readState(): LocalState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<LocalState>;
    return { ...EMPTY, ...parsed };
  } catch {
    return EMPTY;
  }
}

let snapshot: LocalState = EMPTY;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): LocalState {
  return snapshot;
}

function getServerSnapshot(): LocalState {
  return EMPTY;
}

/** Refresh the cached snapshot from localStorage, then notify subscribers. */
export function hydrate(): LocalState {
  snapshot = readState();
  emit();
  return snapshot;
}

export function writeState(patch: Partial<LocalState>): LocalState {
  const next = { ...readState(), ...patch };
  snapshot = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be full or blocked; the UI keeps working without persistence.
  }
  emit();
  return next;
}

export function useLocalState() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const update = useCallback((patch: Partial<LocalState>) => writeState(patch), []);

  const toggleWatchlist = useCallback(
    (item: MediaItem) => {
      const current = readState();
      const inList = current.watchlist.includes(item.id);
      const watchlist = inList ? current.watchlist.filter((id) => id !== item.id) : [item.id, ...current.watchlist];
      const saved = inList ? current.saved : { ...current.saved, [item.id]: item };
      update({ watchlist, saved });
      return !inList;
    },
    [update],
  );

  return { state, update, toggleWatchlist };
}
