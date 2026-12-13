import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminEnabled, adminToken } from "@/lib/admin";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = checkRateLimit(`admin-login:${clientKey(request.headers)}`, 8, 5 * 60_000);
  if (!limit.ok) return NextResponse.json({ ok: false }, { status: 429 });

  if (!adminEnabled()) return NextResponse.json({ ok: false }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as { password?: string };
  if (!body.password || body.password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, adminToken(body.password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
