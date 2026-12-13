import { getProvider } from "@/lib/providers";

export interface AccountStats {
  source: "supabase" | "unavailable";
  usersTotal?: number;
  usersConfirmed?: number;
  usersNew7d?: number;
  signins7d?: number;
  checkedAt: string;
  error?: string;
}

export interface CatalogStats {
  provider: string;
  trendingMovies?: number;
  popularTv?: number;
  latencyMs?: number;
  checkedAt: string;
  error?: string;
}

/** Real numbers from Supabase Auth through the admin_stats() SQL function.
 *  When the call fails we say so instead of showing zeros. */
export async function accountStats(): Promise<AccountStats> {
  const checkedAt = new Date().toISOString();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return { source: "unavailable", checkedAt, error: "SUPABASE_SERVICE_ROLE_KEY is not set" };
  }
  try {
    const response = await fetch(`${url}/rest/v1/rpc/admin_stats`, {
      method: "POST",
      headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: "{}",
      cache: "no-store",
    });
    if (!response.ok) {
      return { source: "unavailable", checkedAt, error: `Supabase answered ${response.status}` };
    }
    const data = (await response.json()) as Record<string, number>;
    return {
      source: "supabase",
      usersTotal: data.users_total ?? 0,
      usersConfirmed: data.users_confirmed ?? 0,
      usersNew7d: data.users_new_7d ?? 0,
      signins7d: data.signins_7d ?? 0,
      checkedAt,
    };
  } catch (error) {
    return { source: "unavailable", checkedAt, error: error instanceof Error ? error.message : String(error) };
  }
}

/** Live catalogue numbers, measured now rather than remembered. */
export async function catalogStats(): Promise<CatalogStats> {
  const checkedAt = new Date().toISOString();
  const provider = getProvider();
  const started = Date.now();
  try {
    const [movies, tv] = await Promise.all([
      provider.trending("movie").catch(() => null),
      provider.trending("tv").catch(() => null),
    ]);
    if (!movies && !tv) {
      return { provider: provider.id, checkedAt, error: "provider returned nothing" };
    }
    return {
      provider: provider.id,
      trendingMovies: movies?.length,
      popularTv: tv?.length,
      latencyMs: Date.now() - started,
      checkedAt,
    };
  } catch (error) {
    return { provider: provider.id, checkedAt, error: error instanceof Error ? error.message : String(error) };
  }
}
