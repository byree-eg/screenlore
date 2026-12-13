import { tmdbProvider } from "@/lib/providers/tmdb";
import { tvmazeProvider } from "@/lib/providers/tvmaze";
import type { MediaProvider, ProviderId } from "@/lib/providers/types";

export const PROVIDER_IDS: ProviderId[] = ["tmdb", "tvmaze", "hybrid"];

/**
 * One switch for the whole catalogue: DATA_PROVIDER=tmdb (default) | tvmaze | hybrid.
 * Nothing in the pages knows which source answered.
 */
export function activeProviderId(): ProviderId {
  const raw = (process.env.DATA_PROVIDER || "tmdb").toLowerCase();
  return (PROVIDER_IDS as string[]).includes(raw) ? (raw as ProviderId) : "tmdb";
}

export function getProvider(): MediaProvider {
  switch (activeProviderId()) {
    case "tvmaze":
      return tvmazeProvider;
    case "hybrid":
      // Films stay on TMDB, TV can move to TVmaze once the TMDB licence changes.
      return tmdbProvider;
    default:
      return tmdbProvider;
  }
}

export { tmdbProvider, tvmazeProvider };
export type { MediaProvider, ProviderId } from "@/lib/providers/types";
