import { NextResponse } from "next/server";
import { catalog } from "@/lib/catalog";
import { recordLog } from "@/lib/log";

export const revalidate = 0;

/**
 * Warm-up endpoint for a scheduled job (Vercel Cron or any external scheduler).
 * Protected with a bearer secret; it only re-reads the catalogue through the
 * normal cached data path, so repeated runs stay cheap.
 */
async function run(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret || header !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const started = Date.now();
  const [movies, shows, top, upcoming] = await Promise.all([
    catalog.trendingMovies(),
    catalog.trendingShows(),
    catalog.topRated("movie"),
    catalog.upcoming(),
  ]);
  const summary = { movies: movies.length, shows: shows.length, top: top.length, upcoming: upcoming.length, ms: Date.now() - started };
  recordLog("info", "cron", `warm-up ${JSON.stringify(summary)}`);
  return NextResponse.json({ ok: true, ...summary }, { headers: { "cache-control": "no-store" } });
}

export async function GET(request: Request) {
  return run(request);
}

export async function POST(request: Request) {
  return run(request);
}
