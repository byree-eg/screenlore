import { NextResponse } from "next/server";
import { catalog } from "@/lib/catalog";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";

export const revalidate = 0;

export async function GET(request: Request) {
  const limit = checkRateLimit(`search:${clientKey(request.headers)}`, 60, 60_000);
  if (!limit.ok) return NextResponse.json({ items: [] }, { status: 429 });

  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (!query) return NextResponse.json({ items: [] });

  const result = await catalog.search(query.slice(0, 80));
  return NextResponse.json(
    {
      items: result.items.slice(0, 8).map((item) => ({
        id: item.source === "tvmaze" ? item.id : `${item.type}-${item.sourceId}`,
        title: item.title,
        year: item.year,
        type: item.type,
        poster: item.poster,
      })),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
