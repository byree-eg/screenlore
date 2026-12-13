import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidToken } from "@/lib/admin";
import { accountStats, catalogStats } from "@/lib/admin-stats";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const limited = checkRateLimit(`admin-stats:${clientKey(request.headers)}`, 20, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "too many requests" }, { status: 429, headers: { "retry-after": String(limited.retryAfter) } });
  }
  const store = await cookies();
  if (!isValidToken(store.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const [accounts, catalog] = await Promise.all([accountStats(), catalogStats()]);
  return NextResponse.json({ accounts, catalog }, { headers: { "cache-control": "no-store" } });
}
