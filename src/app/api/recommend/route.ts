import { NextResponse } from "next/server";
import { catalog, catalogStatus } from "@/lib/catalog";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { rankItems } from "@/lib/recommend";
import { isLocale, type Locale } from "@/lib/i18n/config";
import type { MediaItem, ScoredItem, TasteProfile } from "@/lib/types";

export const revalidate = 0;

const MAX_GENRES = 12;
const MAX_TITLES = 5;

function sanitizeProfile(input: unknown): TasteProfile | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const genres = Array.isArray(raw.genres)
    ? raw.genres.filter((genre): genre is string => typeof genre === "string").slice(0, MAX_GENRES)
    : [];
  const likedTitles = Array.isArray(raw.likedTitles)
    ? raw.likedTitles.filter((title): title is string => typeof title === "string").slice(0, MAX_TITLES)
    : [];
  const type = raw.type === "movie" || raw.type === "tv" ? raw.type : "both";
  if (!genres.length && !likedTitles.length) return null;

  return {
    genres,
    type,
    era: raw.era === "new" || raw.era === "classic" ? raw.era : "any",
    likedTitles,
    liked: [],
    pace: raw.pace === "fast" || raw.pace === "slow" ? raw.pace : "any",
    twist: raw.twist === true,
    mystery: raw.mystery === true,
    languages: Array.isArray(raw.languages)
      ? raw.languages.filter((value): value is string => typeof value === "string").slice(0, 8)
      : [],
    ageLimit: typeof raw.ageLimit === "number" && raw.ageLimit > 0 ? Math.min(5, raw.ageLimit) : undefined,
    discovery: raw.discovery === "popular" || raw.discovery === "hidden" ? raw.discovery : "any",
    maxRuntime: typeof raw.maxRuntime === "number" && raw.maxRuntime > 0 ? Math.min(300, raw.maxRuntime) : undefined,
    moods: Array.isArray(raw.moods) ? raw.moods.filter((value): value is string => typeof value === "string").slice(0, 4) : [],
    feedback: raw.feedback && typeof raw.feedback === "object" ? (raw.feedback as TasteProfile["feedback"]) : {},
    history: Array.isArray(raw.history) ? raw.history.filter((value): value is string => typeof value === "string").slice(0, 50) : [],
  };
}

async function resolveLiked(profile: TasteProfile): Promise<MediaItem[]> {
  const resolved: MediaItem[] = [];
  for (const title of profile.likedTitles.slice(0, MAX_TITLES)) {
    const result = await catalog.search(title);
    const first = result.items[0];
    if (first) resolved.push(first);
  }
  return resolved;
}

export async function POST(request: Request) {
  const limit = checkRateLimit(`recommend:${clientKey(request.headers)}`, 40, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ ok: false, reason: "rate_limited" }, { status: 429, headers: { "retry-after": String(limit.retryAfter) } });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid_json" }, { status: 400 });
  }

  const payload = body as { profile?: unknown; locale?: unknown; limit?: unknown };
  const profile = sanitizeProfile(payload.profile);
  const locale: Locale = isLocale(typeof payload.locale === "string" ? payload.locale : undefined) ? (payload.locale as Locale) : "en";
  const wanted = typeof payload.limit === "number" ? Math.min(20, Math.max(3, payload.limit)) : 10;

  if (!profile) {
    return NextResponse.json({ ok: false, reason: "profile_incomplete" }, { status: 400 });
  }
  if (!catalogStatus().tmdb) {
    return NextResponse.json({ ok: false, reason: "catalog_not_configured", movies: [], shows: [] }, { status: 503 });
  }

  profile.liked = await resolveLiked(profile);

  const types: ("movie" | "tv")[] = profile.type === "both" ? ["movie", "tv"] : [profile.type];
  const pools = await Promise.all(types.map((type) => catalog.candidates(profile.genres, type)));
  const moviePool = types.includes("movie") ? pools[types.indexOf("movie")] ?? [] : [];
  const showPool = types.includes("tv") ? pools[types.indexOf("tv")] ?? [] : [];

  const history = profile.history ?? [];
  const movies = moviePool.length ? rankItems(moviePool, profile, { locale, limit: wanted, excludeIds: history }) : [];
  const shows = showPool.length ? rankItems(showPool, profile, { locale, limit: wanted, excludeIds: history }) : [];
  const hidden = rankItems([...moviePool, ...showPool], profile, { locale, limit: 8, mode: "hidden" });
  const fresh = rankItems([...moviePool, ...showPool], profile, { locale, limit: 8, mode: "fresh" });
  const similar = rankItems([...moviePool, ...showPool], profile, { locale, limit: 8, mode: "similar" });
  const unexpected = rankItems([...moviePool, ...showPool], profile, { locale, limit: 6, mode: "unexpected" });

  const strip = (entries: ScoredItem[]) => entries.map((entry) => ({ ...entry, item: entry.item }));

  return NextResponse.json(
    {
      ok: true,
      movies: strip(movies),
      shows: strip(shows),
      hidden: strip(hidden),
      fresh: strip(fresh),
      similar: strip(similar),
      unexpected: strip(unexpected),
      likedResolved: profile.liked.map((item) => ({ id: item.id, title: item.title })),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
