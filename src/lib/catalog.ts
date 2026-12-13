import { tmdb, tmdbConfigured } from "@/lib/tmdb";
import { tvmaze } from "@/lib/tvmaze";
import type { MediaItem, MediaType, Paged, SearchFilters } from "@/lib/types";

export function catalogStatus() {
  return {
    tmdb: tmdbConfigured(),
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
    if (!tmdbConfigured()) return [];
    return tmdb.trending("movie").catch(() => []);
  },
  async trendingShows(): Promise<MediaItem[]> {
    if (tmdbConfigured()) return tmdb.trending("tv").catch(() => []);
    return tvmaze.newest(20).catch(() => []);
  },
  async popular(type: MediaType): Promise<MediaItem[]> {
    if (!tmdbConfigured()) return type === "tv" ? tvmaze.newest(20).catch(() => []) : [];
    return tmdb.popular(type).catch(() => []);
  },
  async topRated(type: MediaType): Promise<MediaItem[]> {
    if (!tmdbConfigured()) return [];
    return tmdb.topRated(type).catch(() => []);
  },
  async latest(): Promise<MediaItem[]> {
    if (!tmdbConfigured()) return [];
    return tmdb.nowPlaying().catch(() => []);
  },
  async upcoming(): Promise<MediaItem[]> {
    if (!tmdbConfigured()) return [];
    return tmdb.upcoming().catch(() => []);
  },
  async onTheAir(): Promise<MediaItem[]> {
    if (tmdbConfigured()) return tmdb.onTheAir().catch(() => []);
    return tvmaze.newest(20).catch(() => []);
  },
  async getById(ref: string): Promise<MediaItem | null> {
    try {
      if (ref.startsWith("tvmaze-")) return await tvmaze.detail(ref.slice("tvmaze-".length));
      if (!tmdbConfigured()) return null;
      if (ref.startsWith("tv-")) return await tmdb.detail(ref.slice(3), "tv");
      if (ref.startsWith("movie-")) return await tmdb.detail(ref.slice(6), "movie");
      return await tmdb.detail(ref, "movie");
    } catch {
      return null;
    }
  },
  async search(query: string, page = 1): Promise<Paged<MediaItem>> {
    if (!query.trim()) return { items: [], page: 1, totalPages: 1 };
    if (tmdbConfigured()) return tmdb.search(query, page).catch(() => ({ items: [], page: 1, totalPages: 1 }));
    return tvmaze.search(query).catch(() => ({ items: [], page: 1, totalPages: 1 }));
  },
  async discover(filters: SearchFilters): Promise<Paged<MediaItem>> {
    if (!tmdbConfigured()) return { items: [], page: 1, totalPages: 1 };
    return tmdb.discover(filters).catch(() => ({ items: [], page: 1, totalPages: 1 }));
  },
  async similar(item: MediaItem): Promise<MediaItem[]> {
    if (item.source === "tmdb" && tmdbConfigured()) {
      return tmdb.similar(item.sourceId, item.type).catch(() => []);
    }
    return [];
  },
  async candidates(genres: string[], type: "movie" | "tv"): Promise<MediaItem[]> {
    if (!tmdbConfigured()) {
      if (type === "tv") return tvmaze.newest(30).catch(() => []);
      return [];
    }
    return tmdb.candidates(genres, type).catch(() => []);
  },
  async hiddenGems(type: MediaType): Promise<MediaItem[]> {
    if (!tmdbConfigured()) return [];
    const page = await tmdb.discover({ type, sort: "rating", minRating: 7.4, page: 2 }).catch(() => null);
    if (!page) return [];
    return page.items.filter((item) => (item.popularity ?? 0) < 60);
  },
};
