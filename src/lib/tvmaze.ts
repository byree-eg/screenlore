import { fetchJson, HttpError } from "@/lib/http";
import { toGenreKey } from "@/lib/genres";
import type { MediaItem, Paged } from "@/lib/types";

const BASE = "https://api.tvmaze.com";

interface TvMazeShow {
  id: number;
  name: string;
  language?: string | null;
  genres?: string[];
  status?: string;
  runtime?: number | null;
  averageRuntime?: number | null;
  premiered?: string | null;
  officialSite?: string | null;
  rating?: { average?: number | null };
  weight?: number;
  network?: { name?: string; country?: { code?: string } } | null;
  webChannel?: { name?: string } | null;
  image?: { medium?: string; original?: string } | null;
  summary?: string | null;
  _embedded?: {
    cast?: { person: { id: number; name: string; image?: { medium?: string } | null }; character?: { name?: string } }[];
  };
}

function stripHtml(value?: string | null): string {
  if (!value) return "";
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function yearOf(date?: string | null): number | undefined {
  if (!date) return undefined;
  const year = Number(date.slice(0, 4));
  return Number.isFinite(year) ? year : undefined;
}

function normalize(show: TvMazeShow): MediaItem {
  return {
    id: `tvmaze-${show.id}`,
    source: "tvmaze",
    sourceId: String(show.id),
    type: "tv",
    title: show.name,
    originalTitle: show.name,
    overview: stripHtml(show.summary),
    year: yearOf(show.premiered),
    releaseDate: show.premiered ?? undefined,
    genres: (show.genres ?? []).map(toGenreKey),
    keywords: [],
    rating: show.rating?.average ?? undefined,
    popularity: show.weight,
    runtime: show.averageRuntime ?? show.runtime ?? undefined,
    poster: show.image?.medium ?? null,
    backdrop: show.image?.original ?? null,
    language: show.language ?? undefined,
    country: show.network?.country?.code ?? undefined,
    status: show.status,
    trailerKey: null,
    people: (show._embedded?.cast ?? []).slice(0, 12).map((entry) => ({
      id: `tvmaze-person-${entry.person.id}`,
      name: entry.person.name,
      role: "cast" as const,
      character: entry.character?.name,
      photo: entry.person.image?.medium ?? null,
    })),
  };
}

let cachedLastPage: number | null = null;

/** TVmaze paginates the whole catalogue; the newest shows sit on the last page. */
async function lastShowPage(): Promise<number> {
  if (cachedLastPage) return cachedLastPage;
  let low = 1;
  let high = 400;
  for (let probe = 0; probe < 9; probe += 1) {
    const mid = Math.floor((low + high) / 2);
    try {
      await fetchJson<TvMazeShow[]>(`${BASE}/shows?page=${mid}`, { revalidate: 86_400, retries: 0 });
      low = mid;
      if (high - low <= 1) break;
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) {
        high = mid;
        if (high - low <= 1) break;
      } else {
        throw error;
      }
    }
  }
  cachedLastPage = low;
  return low;
}

export const tvmaze = {
  newest: async (count = 20): Promise<MediaItem[]> => {
    const page = await lastShowPage();
    const shows = await fetchJson<TvMazeShow[]>(`${BASE}/shows?page=${page}`, { revalidate: 3600 });
    return shows
      .filter((show) => show.image?.medium)
      .slice(-count)
      .reverse()
      .map(normalize);
  },
  search: async (query: string): Promise<Paged<MediaItem>> => {
    const results = await fetchJson<{ score: number; show: TvMazeShow }[]>(
      `${BASE}/search/shows?q=${encodeURIComponent(query)}`,
      { revalidate: 3600 },
    );
    return { items: results.map((entry) => normalize(entry.show)), page: 1, totalPages: 1 };
  },
  detail: async (id: string): Promise<MediaItem> => {
    const show = await fetchJson<TvMazeShow>(`${BASE}/shows/${id}?embed[]=cast`, { revalidate: 86_400 });
    return normalize(show);
  },
};
