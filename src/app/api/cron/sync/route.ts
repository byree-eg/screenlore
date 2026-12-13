import { NextResponse } from "next/server";
import { runSync } from "@/lib/sync";

export const dynamic = "force-dynamic";

function secretMatches(given: string | null): boolean {
  const expected = process.env.CRON_SECRET;
  if (!expected || !given || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const given = request.headers.get("x-cron-secret") ?? url.searchParams.get("secret");
  if (!secretMatches(given)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const result = await runSync();
  return NextResponse.json(result, { headers: { "cache-control": "no-store" } });
}
