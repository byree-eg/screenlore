import { fetchJson, HttpError } from "@/lib/http";
import { toGenreKey } from "@/lib/genres";
import type { MediaItem, MediaType, Paged, SearchFilters, WatchProvider } from "@/lib/types";
import { SITE } from "@/lib/site";

const BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";
const LANGUAGE = "en-US";

export function tmdbConfigured(): boolean {
  return Boolean(process.env.TMDB_API_KEY || process.env.TMDB_READ_TOKEN);
}

function image(path: string | null | undefined, size: "w342" | "w500" | "w780" | "original"): string | null {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

async function tmdbGet<T>(path: string, params: Record<string, string | number | undefined> = {}, revalidate = 3600): Promise<T> {
  const token = process.env.TMDB_READ_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (!token && !key) throw new HttpError("TMDB is not configured", 503);

  const search = new URLSearchParams({ language: LANGUAGE });
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(name, String(value));
  }
  if (!token && key) search.set("api_key", key);

  const url = `${BASE}${path}?${search.toString()}`;
  return fetchJson<T>(url, {
    revalidate,
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
}

interface TmdbListItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  poster_path?: string | null;
  backdrop_path?: string | null;
  original_language?: string;
}

interface TmdbDetail extends TmdbListItem {
  genres?: { id: number; name: string }[];
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  status?: string;
  origin_country?: string[];
  production_countries?: { iso_3166_1: string; name: string }[];
  credits?: {
    cast?: { id: number; name: string; character?: string; profile_path?: string | null }[];
    crew?: { id: number; name: string; job?: string; profile_path?: string | null }[];
  };
  videos?: { results?: { key: string; site: string; type: string; official?: boolean }[] };
  keywords?: { keywords?: { id: number; name: string }[]; results?: { id: number; name: string }[] };
  "watch/providers"?: {
    results?: Record<
      string,
      {
        link?: string;
        flatrate?: { provider_name: string; logo_path?: string | null }[];
        rent?: { provider_name: string; logo_path?: string | null }[];
        buy?: { provider_name: string; logo_path?: string | null }[];
        free?: { provider_name: string; logo_path?: string | null }[];
        ads?: { provider_name: string; logo_path?: string | null }[];
      }
    >;
  };
  release_dates?: { results?: { iso_3166_1: string; release_dates?: { certification?: string }[] }[] };
  content_ratings?: { results?: { iso_3166_1: string; rating?: string }[] };
}

function yearOf(date?: string): number | undefined {
  if (!date) return undefined;
  const year = Number(date.slice(0, 4));
  return Number.isFinite(year) && year > 1800 ? year : undefined;
}

function normalizeList(item: TmdbListItem, type: MediaType, genreMap: Map<number, string>): MediaItem {
  const genres = (item.genre_ids ?? []).map((id) => toGenreKey(genreMap.get(id) ?? ""));
  return {
    id: `tmdb-${item.id}`,
    source: "tmdb",
    sourceId: String(item.id),
    type,
    title: item.title ?? item.name ?? "Untitled",
    originalTitle: item.original_title ?? item.original_name ?? item.title ?? item.name ?? "Untitled",
    overview: item.overview ?? "",
    year: yearOf(item.release_date ?? item.first_air_date),
    releaseDate: item.release_date ?? item.first_air_date,
    genres: genres.filter(Boolean),
    keywords: [],
    rating: typeof item.vote_average === "number" ? Math.round(item.vote_average * 10) / 10 : undefined,
    ratingCount: item.vote_count,
    popularity: item.popularity,
    poster: image(item.poster_path, "w500"),
    backdrop: image(item.backdrop_path, "w780"),
    language: item.original_language,
    people: [],
  };
}

function normalizeDetail(raw: TmdbDetail, type: MediaType): MediaItem {
  const region = SITE.region;
  const providerBlock = raw["watch/providers"]?.results?.[region];
  const providers: WatchProvider[] = [];
  const pushProviders = (list: { provider_name: string; logo_path?: string | null }[] | undefined, kind: WatchProvider["kind"]) => {
    for (const entry of list ?? []) {
      if (providers.some((p) => p.name === entry.provider_name && p.kind === kind)) continue;
      providers.push({ name: entry.provider_name, logo: image(entry.logo_path, "w342"), kind });
    }
  };
  pushProviders(providerBlock?.flatrate, "flatrate");
  pushProviders(providerBlock?.free, "free");
  pushProviders(providerBlock?.ads, "ads");
  pushProviders(providerBlock?.rent, "rent");
  pushProviders(providerBlock?.buy, "buy");

  const trailer = (raw.videos?.results ?? []).find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official)
    ?? (raw.videos?.results ?? []).find((v) => v.site === "YouTube" && v.type === "Trailer")
    ?? (raw.videos?.results ?? []).find((v) => v.site === "YouTube");

  const cast = (raw.credits?.cast ?? []).slice(0, 12).map((person) => ({
    id: `tmdb-${person.id}`,
    name: person.name,
    role: "cast" as const,
    character: person.character,
    photo: image(person.profile_path, "w342"),
  }));
  const crew = raw.credits?.crew ?? [];
  const leadCrew = type === "movie"
    ? crew.filter((person) => person.job === "Director").slice(0, 2).map((person) => ({
        id: `tmdb-${person.id}`,
        name: person.name,
        role: "director" as const,
        photo: image(person.profile_path, "w342"),
      }))
    : (raw.credits?.crew ?? []).filter((person) => person.job === "Executive Producer" || person.job === "Creator").slice(0, 2).map((person) => ({
        id: `tmdb-${person.id}`,
        name: person.name,
        role: "creator" as const,
        photo: image(person.profile_path, "w342"),
      }));

  const keywords = (raw.keywords?.keywords ?? raw.keywords?.results ?? []).map((k) => k.name.toLowerCase()).slice(0, 20);

  const certifications = raw.release_dates?.results?.find((entry) => entry.iso_3166_1 === region)
    ?.release_dates?.map((entry) => entry.certification).find((value) => Boolean(value) && value !== "NR")
    ?? raw.content_ratings?.results?.find((entry) => entry.iso_3166_1 === region)?.rating;

  return {
    id: `tmdb-${raw.id}`,
    source: "tmdb",
    sourceId: String(raw.id),
    type,
    title: raw.title ?? raw.name ?? "Untitled",
    originalTitle: raw.original_title ?? raw.original_name ?? raw.title ?? raw.name ?? "Untitled",
    overview: raw.overview ?? "",
    year: yearOf(raw.release_date ?? raw.first_air_date),
    releaseDate: raw.release_date ?? raw.first_air_date,
    genres: (raw.genres ?? []).map((genre) => toGenreKey(genre.name)),
    keywords,
    rating: typeof raw.vote_average === "number" ? Math.round(raw.vote_average * 10) / 10 : undefined,
    ratingCount: raw.vote_count,
    popularity: raw.popularity,
    runtime: raw.runtime ?? raw.episode_run_time?.[0],
    seasons: raw.number_of_seasons,
    episodes: raw.number_of_episodes,
    poster: image(raw.poster_path, "w500"),
    backdrop: image(raw.backdrop_path, "original"),
    language: raw.original_language,
    country: raw.origin_country?.[0] ?? raw.production_countries?.[0]?.iso_3166_1,
    ageRating: certifications,
    status: raw.status,
    trailerKey: trailer?.key ?? null,
    people: [...leadCrew, ...cast],
    providers,
  };
}

async function genreMap(type: MediaType): Promise<Map<number, string>> {
  const data = await tmdbGet<{ genres: { id: number; name: string }[] }>(`/genre/${type}/list`, {}, 86_400);
  return new Map(data.genres.map((genre) => [genre.id, genre.name]));
}

interface TmdbListResponse {
  page: number;
  total_pages: number;
  total_results: number;
  results: TmdbListItem[];
}

async function listToItems(response: TmdbListResponse, type: MediaType, genreLookup: Map<number, string>): Promise<Paged<MediaItem>> {
  return {
    items: response.results.map((item) => normalizeList(item, type, genreLookup)),
    page: response.page,
    totalPages: response.total_pages,
    totalResults: response.total_results,
  };
}

export const tmdb = {
  trending: async (type: MediaType): Promise<MediaItem[]> => {
    const [lookup, data] = await Promise.all([
      genreMap(type),
      tmdbGet<TmdbListResponse>(`/trending/${type}/week`, { page: 1 }, 1800),
    ]);
    return (await listToItems(data, type, lookup)).items;
  },
  popular: async (type: MediaType): Promise<MediaItem[]> => {
    const [lookup, data] = await Promise.all([
      genreMap(type),
      tmdbGet<TmdbListResponse>(`/${type}/popular`, { page: 1 }, 3600),
    ]);
    return (await listToItems(data, type, lookup)).items;
  },
  topRated: async (type: MediaType): Promise<MediaItem[]> => {
    const [lookup, data] = await Promise.all([
      genreMap(type),
      tmdbGet<TmdbListResponse>(`/${type}/top_rated`, { page: 1 }, 86_400),
    ]);
    return (await listToItems(data, type, lookup)).items;
  },
  nowPlaying: async (): Promise<MediaItem[]> => {
    const [lookup, data] = await Promise.all([
      genreMap("movie"),
      tmdbGet<TmdbListResponse>("/movie/now_playing", { page: 1, region: SITE.region }, 3600),
    ]);
    return (await listToItems(data, "movie", lookup)).items;
  },
  upcoming: async (): Promise<MediaItem[]> => {
    const [lookup, data] = await Promise.all([
      genreMap("movie"),
      tmdbGet<TmdbListResponse>("/movie/upcoming", { page: 1, region: SITE.region }, 3600),
    ]);
    return (await listToItems(data, "movie", lookup)).items;
  },
  onTheAir: async (): Promise<MediaItem[]> => {
    const [lookup, data] = await Promise.all([
      genreMap("tv"),
      tmdbGet<TmdbListResponse>("/tv/on_the_air", { page: 1 }, 3600),
    ]);
    return (await listToItems(data, "tv", lookup)).items;
  },
  detail: async (sourceId: string, type: MediaType): Promise<MediaItem> => {
    const data = await tmdbGet<TmdbDetail>(
      `/${type}/${sourceId}`,
      { append_to_response: "credits,videos,watch/providers,keywords,release_dates,content_ratings" },
      86_400,
    );
    return normalizeDetail(data, type);
  },
  search: async (query: string, page = 1): Promise<Paged<MediaItem>> => {
    const [movieLookup, tvLookup, data] = await Promise.all([
      genreMap("movie"),
      genreMap("tv"),
      tmdbGet<{ page: number; total_pages: number; total_results: number; results: (TmdbListItem & { media_type: string })[] }>(
        "/search/multi",
        { query, page, include_adult: "false" },
        3600,
      ),
    ]);
    const items = data.results
      .filter((item) => item.media_type === "movie" || item.media_type === "tv")
      .map((item) =>
        normalizeList(item, item.media_type as MediaType, item.media_type === "movie" ? movieLookup : tvLookup),
      );
    return { items, page: data.page, totalPages: data.total_pages, totalResults: data.total_results };
  },
  similar: async (sourceId: string, type: MediaType): Promise<MediaItem[]> => {
    const [lookup, data] = await Promise.all([
      genreMap(type),
      tmdbGet<TmdbListResponse>(`/${type}/${sourceId}/recommendations`, { page: 1 }, 86_400).catch(() =>
        tmdbGet<TmdbListResponse>(`/${type}/${sourceId}/similar`, { page: 1 }, 86_400),
      ),
    ]);
    return (await listToItems(data, type, lookup)).items;
  },
  discover: async (filters: SearchFilters): Promise<Paged<MediaItem>> => {
    const type: MediaType = filters.type === "tv" ? "tv" : "movie";
    const lookup = await genreMap(type);
    const genreId = filters.genre ? [...lookup.entries()].find(([, name]) => toGenreKey(name) === filters.genre)?.[0] : undefined;

    let personId: string | undefined;
    if (filters.person) {
      const people = await tmdbGet<{ results: { id: number; name: string }[] }>("/search/person", { query: filters.person }, 86_400);
      personId = people.results[0] ? String(people.results[0].id) : "-1";
    }

    const params: Record<string, string | number | undefined> = {
      page: filters.page ?? 1,
      sort_by:
        filters.sort === "rating"
          ? "vote_average.desc"
          : filters.sort === "newest"
            ? type === "movie"
              ? "primary_release_date.desc"
              : "first_air_date.desc"
            : "popularity.desc",
      include_adult: "false",
      "vote_count.gte": filters.sort === "rating" ? 200 : 30,
    };
    if (genreId) params.with_genres = genreId;
    if (filters.minRating) params["vote_average.gte"] = filters.minRating;
    if (filters.language) params.with_original_language = filters.language;
    if (personId) params.with_people = personId;
    if (type === "movie") {
      if (filters.yearFrom) params["primary_release_date.gte"] = `${filters.yearFrom}-01-01`;
      if (filters.yearTo) params["primary_release_date.lte"] = `${filters.yearTo}-12-31`;
      if (filters.country) params.with_origin_country = filters.country;
    } else {
      if (filters.yearFrom) params["first_air_date.gte"] = `${filters.yearFrom}-01-01`;
      if (filters.yearTo) params["first_air_date.lte"] = `${filters.yearTo}-12-31`;
    }

    const data = await tmdbGet<TmdbListResponse>(`/discover/${type}`, params, 3600);
    return listToItems(data, type, lookup);
  },
  /** Candidate pool used by the recommendation engine. */
  candidates: async (genres: string[], type: "movie" | "tv"): Promise<MediaItem[]> => {
    const [popular, top, recent] = await Promise.all([
      tmdb.popular(type).catch(() => []),
      tmdb.topRated(type).catch(() => []),
      tmdb.discover({ type, sort: "newest", page: 1 }).then((page) => page.items).catch(() => []),
    ]);
    const genreSets = genres.length
      ? await Promise.all(
          genres.slice(0, 3).map((genre) =>
            tmdb.discover({ type, genre, sort: "rating", page: 1 }).then((page) => page.items).catch(() => []),
          ),
        )
      : [];
    const merged = new Map<string, MediaItem>();
    for (const item of [...popular, ...top, ...recent, ...genreSets.flat()]) {
      if (!merged.has(item.id)) merged.set(item.id, item);
    }
    return [...merged.values()];
  },
};
