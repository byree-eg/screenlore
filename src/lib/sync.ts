import { getProvider } from "@/lib/providers";

export interface SyncRun {
  ran_at: string;
  provider: string;
  ok: boolean;
  movies: number | null;
  series: number | null;
  latency_ms: number | null;
  note: string | null;
}

function adminHeaders(): Record<string, string> | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!key || !url) return null;
  return { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" };
}

/** One real sync pass: ask the provider for the current catalogue, then record
 *  what actually came back. Returns the row it wrote. */
export async function runSync(): Promise<{ run: Omit<SyncRun, "ran_at">; recorded: boolean; error?: string }> {
  const provider = getProvider();
  const started = Date.now();
  let movies: number | null = null;
  let series: number | null = null;
  let note: string | null = null;

  try {
    const [m, s] = await Promise.all([
      provider.trending("movie").catch(() => null),
      provider.trending("tv").catch(() => null),
    ]);
    movies = m ? m.length : null;
    series = s ? s.length : null;
    if (movies === null && series === null) note = "provider returned nothing";
  } catch (error) {
    note = error instanceof Error ? error.message : String(error);
  }

  const row = {
    provider: provider.id,
    ok: note === null,
    movies,
    series,
    latency_ms: Date.now() - started,
    note,
  };

  const headers = adminHeaders();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!headers || !url) return { run: row, recorded: false, error: "service key not configured" };

  try {
    const response = await fetch(`${url}/rest/v1/sync_runs`, {
      method: "POST",
      headers: { ...headers, prefer: "return=minimal" },
      body: JSON.stringify(row),
      cache: "no-store",
    });
    if (!response.ok) return { run: row, recorded: false, error: `Supabase answered ${response.status}` };
    return { run: row, recorded: true };
  } catch (error) {
    return { run: row, recorded: false, error: error instanceof Error ? error.message : String(error) };
  }
}

export async function recentSyncRuns(limit = 5): Promise<SyncRun[]> {
  const headers = adminHeaders();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!headers || !url) return [];
  try {
    const response = await fetch(`${url}/rest/v1/sync_runs?select=ran_at,provider,ok,movies,series,latency_ms,note&order=ran_at.desc&limit=${limit}`, {
      headers,
      cache: "no-store",
    });
    if (!response.ok) return [];
    return (await response.json()) as SyncRun[];
  } catch {
    return [];
  }
}
