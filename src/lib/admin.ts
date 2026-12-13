import { createHash } from "node:crypto";

export const ADMIN_COOKIE = "sl_admin";

export function adminEnabled(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 8);
}

export function adminToken(password: string): string {
  return createHash("sha256").update(`${password}::screenlore-admin`).digest("hex");
}

export function isValidToken(token: string | undefined): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 8 || !token) return false;
  return token === adminToken(password);
}
