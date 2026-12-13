import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidToken } from "@/lib/admin";
import { accountStats, catalogStats } from "@/lib/admin-stats";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = await cookies();
  if (!isValidToken(store.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const [accounts, catalog] = await Promise.all([accountStats(), catalogStats()]);
  return NextResponse.json({ accounts, catalog }, { headers: { "cache-control": "no-store" } });
}
