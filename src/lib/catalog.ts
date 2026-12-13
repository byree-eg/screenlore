import { getProvider } from "@/lib/providers";
import { tvmaze } from "@/lib/tvmaze";
import type { MediaItem, MediaType, Paged, SearchFilters } from "@/lib/types";

export function catalogStatus() {
  return {
    tmdb: getProvider().id === "tmdb" && getProvider().configured(),
    tvmaze: true,
    region: process.env.TMDB_REGION || "EG",
  };
}

/**
 * The catalogue layer every page talks to. TMDB is the primary source; TVmaze
 * keeps TV browsing and search alive when no TMDB key is present, so the site
 * never shows invented data.
 */
export const catalog = {
  async trendingMovies(): Promise<MediaItem[]> {
    if (!getProvider().configured()) return [];
    return getProvider().trending("movie").catch(() => []);
  },
  async trendingShows(): Promise<MediaItem[]> {
    if (getProvider().configured()) return getProvider().trending("tv").catch(() => []);
    return tvmaze.newest(20).catch(() => []);
  },
  async popular(type: MediaType): Promise<MediaItem[]> {
    if (!getProvider().configured()) return type === "tv" ? tvmaze.newest(20).catch(() => []) : [];
    return getProvider().popular(type).catch(() => []);
  },
  async topRated(type: MediaType): Promise<MediaItem[]> {
    if (!getProvider().configured()) return [];
    return getProvider().topRated(type).catch(() => []);
  },
  async latest(): Promise<MediaItem[]> {
    if (!getProvider().configured()) return [];
    return getProvider().nowPlaying().catch(() => []);
  },
  async upcoming(): Promise<MediaItem[]> {
    if (!getProvider().configured()) return [];
    return getProvider().upcoming().catch(() => []);
  },
  async onTheAir(): Promise<MediaItem[]> {
    if (getProvider().configured()) return getProvider().onTheAir().catch(() => []);
    return tvmaze.newest(20).catch(() => []);
  },
  async getById(ref: string): Promise<MediaItem | null> {
    try {
      if (ref.startsWith("tvmaze-")) return await tvmaze.detail(ref.slice("tvmaze-".length));
      if (!getProvider().configured()) return null;
      if (ref.startsWith("tv-")) return await getProvider().detail(ref.slice(3), "tv");
      if (ref.startsWith("movie-")) return await getProvider().detail(ref.slice(6), "movie");
      return await getProvider().detail(ref, "movie");
    } catch {
      return null;
    }
  },
  async search(query: string, page = 1): Promise<Paged<MediaItem>> {
    if (!query.trim()) return { items: [], page: 1, totalPages: 1 };
    if (getProvider().configured()) return getProvider().search(query, page).catch(() => ({ items: [], page: 1, totalPages: 1 }));
    return tvmaze.search(query).catch(() => ({ items: [], page: 1, totalPages: 1 }));
  },
  async discover(filters: SearchFilters): Promise<Paged<MediaItem>> {
    if (!getProvider().configured()) return { items: [], page: 1, totalPages: 1 };
    return getProvider().discover(filters).catch(() => ({ items: [], page: 1, totalPages: 1 }));
  },
  async similar(item: MediaItem): Promise<MediaItem[]> {
    if (item.source === "tmdb" && getProvider().configured()) {
      return getProvider().similar(item.sourceId, item.type).catch(() => []);
    }
    return [];
  },
  async candidates(genres: string[], type: "movie" | "tv"): Promise<MediaItem[]> {
    if (!getProvider().configured()) {
      if (type === "tv") return tvmaze.newest(30).catch(() => []);
      return [];
    }
    return getProvider().candidates(genres, type).catch(() => []);
  },
  async hiddenGems(type: MediaType): Promise<MediaItem[]> {
    if (!getProvider().configured()) return [];
    const page = await getProvider().discover({ type, sort: "rating", minRating: 7.4, page: 2 }).catch(() => null);
    if (!page) return [];
    return page.items.filter((item) => (item.popularity ?? 0) < 60);
  },
};
