export type MediaType = "movie" | "tv";
export type SourceId = "tmdb" | "tvmaze";

export interface Credit {
  id: string;
  name: string;
  role: "cast" | "director" | "creator";
  character?: string;
  photo?: string | null;
}

export interface WatchProvider {
  name: string;
  logo?: string | null;
  kind: "flatrate" | "rent" | "buy" | "free" | "ads";
}

export interface MediaItem {
  /** Provider-prefixed stable id, e.g. "tmdb-550" or "tvmaze-82". */
  id: string;
  source: SourceId;
  sourceId: string;
  type: MediaType;
  title: string;
  originalTitle: string;
  overview: string;
  year?: number;
  releaseDate?: string;
  genres: string[];
  keywords: string[];
  rating?: number;
  ratingCount?: number;
  popularity?: number;
  runtime?: number;
  seasons?: number;
  episodes?: number;
  poster?: string | null;
  backdrop?: string | null;
  language?: string;
  country?: string;
  ageRating?: string;
  status?: string;
  trailerKey?: string | null;
  people: Credit[];
  providers?: WatchProvider[];
}

export interface Genre {
  key: string;
  sourceId: string;
  source: SourceId;
}

export interface Paged<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalResults?: number;
}

export interface SearchFilters {
  query?: string;
  type?: MediaType | "both";
  genre?: string;
  yearFrom?: number;
  yearTo?: number;
  minRating?: number;
  language?: string;
  country?: string;
  person?: string;
  sort?: "popularity" | "rating" | "newest";
  page?: number;
}

/** What the quiz collects. Everything except `genres` and `type` may be empty. */
export interface TasteProfile {
  genres: string[];
  type: "movie" | "tv" | "both";
  era?: "new" | "classic" | "any";
  likedTitles: string[];
  liked: MediaItem[];
  pace?: "fast" | "slow" | "any";
  twist?: boolean;
  mystery?: boolean;
  languages?: string[];
  ageLimit?: number;
  discovery?: "popular" | "hidden" | "any";
  maxRuntime?: number;
  moods?: string[];
  /** Feedback accumulated from ratings / watchlist / rejections. */
  feedback?: Record<string, "like" | "dislike" | "seen">;
  history?: string[];
}

export interface ScoredItem {
  item: MediaItem;
  score: number;
  compatibility: number;
  reasons: string[];
}
