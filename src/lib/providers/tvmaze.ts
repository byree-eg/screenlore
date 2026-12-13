import { HttpError } from "@/lib/http";
import { tvmaze } from "@/lib/tvmaze";
import type { MediaProvider, MediaProviderApi } from "@/lib/providers/types";

/**
 * TV-only fallback source (TVmaze, CC BY-SA). Everything film-shaped is
 * unavailable here on purpose: the hybrid provider answers those from another
 * source instead of inventing them.
 */
function unavailable(method: string) {
  return async (): Promise<never> => {
    throw new HttpError(`tvmaze provider has no ${method}`, 503);
  };
}

const stub = {
  trending: unavailable("trending"),
  popular: unavailable("popular"),
  topRated: unavailable("topRated"),
  nowPlaying: unavailable("nowPlaying"),
  upcoming: unavailable("upcoming"),
  onTheAir: tvmaze.newest,
  detail: tvmaze.detail,
  search: tvmaze.search,
  discover: unavailable("discover"),
  similar: unavailable("similar"),
  candidates: unavailable("candidates"),
} as unknown as MediaProviderApi;

export const tvmazeProvider: MediaProvider = {
  ...stub,
  id: "tvmaze",
  configured: () => true,
};
