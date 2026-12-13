import { NextResponse } from "next/server";
import { catalogStatus } from "@/lib/catalog";
import { recordLog } from "@/lib/log";

export const revalidate = 0;

export async function GET() {
  const status = catalogStatus();
  const checks: Record<string, { ok: boolean; ms?: number; error?: string }> = {};

  const probe = async (name: string, url: string, headers: Record<string, string> = {}) => {
    const started = Date.now();
    try {
      const response = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(6000) });
      checks[name] = { ok: response.ok, ms: Date.now() - started };
      if (!response.ok) checks[name].error = `status ${response.status}`;
    } catch (error) {
      checks[name] = { ok: false, ms: Date.now() - started, error: error instanceof Error ? error.message : "failed" };
      recordLog("warn", "health", `${name} probe failed`);
    }
  };

  await probe("tvmaze", "https://api.tvmaze.com/shows/1");
  if (status.tmdb) {
    const key = process.env.TMDB_API_KEY;
    const token = process.env.TMDB_READ_TOKEN;
    await probe(
      "tmdb",
      token ? "https://api.themoviedb.org/3/configuration" : `https://api.themoviedb.org/3/configuration?api_key=${key}`,
      token ? { authorization: `Bearer ${token}` } : {},
    );
  }

  const healthy = Object.values(checks).every((check) => check.ok);
  return NextResponse.json(
    { ok: healthy, catalog: status, checks, at: new Date().toISOString() },
    { headers: { "cache-control": "no-store" } },
  );
}
