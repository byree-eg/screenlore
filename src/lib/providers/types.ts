import type { tmdb } from "@/lib/tmdb";

/** The shape every catalogue source must provide. Derived from the TMDB client
 *  so the two can never drift apart. */
export type MediaProviderApi = typeof tmdb;

export type ProviderId = "tmdb" | "tvmaze" | "hybrid";

export interface MediaProvider extends MediaProviderApi {
  readonly id: ProviderId;
  /** True when the provider has everything it needs to answer requests. */
  configured(): boolean;
}
