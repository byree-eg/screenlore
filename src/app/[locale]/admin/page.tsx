import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ADMIN_COOKIE, adminEnabled, isValidToken } from "@/lib/admin";
import { catalogStatus } from "@/lib/catalog";
import { accountStats, catalogStats } from "@/lib/admin-stats";
import { recentSyncRuns } from "@/lib/sync";
import { recentLogs } from "@/lib/log";
import { AdminLogin } from "@/components/AdminLogin";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.admin.title, robots: { index: false, follow: false } };
}

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const enabled = adminEnabled();
  const store = await cookies();
  const authed = isValidToken(store.get(ADMIN_COOKIE)?.value);
  const status = catalogStatus();

  if (!enabled) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-semibold">{dict.admin.lockedTitle}</h1>
        <p className="mt-2 text-sm text-mist">{dict.admin.lockedBody}</p>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-semibold">{dict.admin.title}</h1>
        <div className="mt-6">
          <AdminLogin labels={{ password: dict.admin.password, login: dict.admin.login, wrong: dict.admin.wrongPassword }} />
        </div>
      </div>
    );
  }

  const env = [
    { name: "TMDB_API_KEY", set: Boolean(process.env.TMDB_API_KEY || process.env.TMDB_READ_TOKEN) },
    { name: "ADMIN_PASSWORD", set: Boolean(process.env.ADMIN_PASSWORD) },
    { name: "CRON_SECRET", set: Boolean(process.env.CRON_SECRET) },
    { name: "NEXT_PUBLIC_SITE_URL", set: Boolean(process.env.NEXT_PUBLIC_SITE_URL) },
    { name: "GROQ_API_KEY", set: Boolean(process.env.GROQ_API_KEY) },
    { name: "GEMINI_API_KEY", set: Boolean(process.env.GEMINI_API_KEY) },
    { name: "NEXT_PUBLIC_SUPABASE_URL", set: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) },
    { name: "SUPABASE_SERVICE_ROLE_KEY", set: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) },
  ];

  const logs = recentLogs(25);
  const [accounts, catalog, syncRuns] = await Promise.all([accountStats(), catalogStats(), recentSyncRuns(5)]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold">{dict.admin.title}</h1>
      <p className="text-xs text-mist">{dict.admin.note}</p>

      <section className="panel p-5">
        <h2 className="text-sm font-semibold">Real numbers (live)</h2>
        <p className="mt-1 text-xs text-mist">Read from the sources just now. Anything that could not be read says so instead of showing a zero.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line p-4">
            <p className="text-xs uppercase tracking-widest text-mist">Accounts</p>
            {accounts.source === "supabase" ? (
              <ul className="mt-2 space-y-1 text-sm">
                <li className="flex justify-between"><span>Users</span><span className="text-cream">{accounts.usersTotal}</span></li>
                <li className="flex justify-between"><span>Email confirmed</span><span className="text-cream">{accounts.usersConfirmed}</span></li>
                <li className="flex justify-between"><span>New in 7 days</span><span className="text-cream">{accounts.usersNew7d}</span></li>
                <li className="flex justify-between"><span>Signed in (7 days)</span><span className="text-cream">{accounts.signins7d}</span></li>
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ember">unavailable: {accounts.error}</p>
            )}
            <p className="mt-3 text-[11px] text-mist">checked {accounts.checkedAt}</p>
          </div>
          <div className="rounded-xl border border-line p-4">
            <p className="text-xs uppercase tracking-widest text-mist">Catalogue</p>
            {catalog.error ? (
              <p className="mt-2 text-sm text-ember">unavailable: {catalog.error}</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                <li className="flex justify-between"><span>Provider</span><span className="text-cream">{catalog.provider}</span></li>
                <li className="flex justify-between"><span>Trending movies</span><span className="text-cream">{catalog.trendingMovies}</span></li>
                <li className="flex justify-between"><span>Trending series</span><span className="text-cream">{catalog.popularTv}</span></li>
                <li className="flex justify-between"><span>Response time</span><span className="text-cream">{catalog.latencyMs} ms</span></li>
              </ul>
            )}
            <p className="mt-3 text-[11px] text-mist">checked {catalog.checkedAt}</p>
          </div>
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="text-sm font-semibold">{dict.admin.providerHealth}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li className="flex items-center justify-between">
            <span>TMDB</span>
            <span className={status.tmdb ? "text-emerald-400" : "text-ember"}>{status.tmdb ? dict.status.configured : dict.status.missing}</span>
          </li>
          <li className="flex items-center justify-between">
            <span>TVmaze</span>
            <span className="text-emerald-400">{dict.status.configured}</span>
          </li>
          <li className="flex items-center justify-between">
            <span>{dict.admin.region}</span>
            <span className="text-mist">{status.region}</span>
          </li>
        </ul>
      </section>

      <section className="panel p-5">
        <h2 className="text-sm font-semibold">{dict.admin.envChecklist}</h2>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {env.map((entry) => (
            <li key={entry.name} className="flex items-center justify-between rounded-lg border border-line px-3 py-2">
              <code className="text-xs">{entry.name}</code>
              <span className={entry.set ? "text-emerald-400" : "text-mist"}>{entry.set ? dict.admin.set : dict.admin.missing}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel p-5">
        <h2 className="text-sm font-semibold">Sync runs (recorded in Supabase)</h2>
        {syncRuns.length ? (
          <table className="mt-3 w-full text-left text-xs">
            <thead className="text-mist">
              <tr>
                <th className="py-1">Ran at</th>
                <th className="py-1">Provider</th>
                <th className="py-1">Movies</th>
                <th className="py-1">Series</th>
                <th className="py-1">ms</th>
                <th className="py-1">Status</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {syncRuns.map((run, index) => (
                <tr key={`${run.ran_at}-${index}`} className="border-t border-line/60">
                  <td className="py-1">{run.ran_at.replace("T", " ").slice(0, 19)}</td>
                  <td className="py-1">{run.provider}</td>
                  <td className="py-1">{run.movies ?? "-"}</td>
                  <td className="py-1">{run.series ?? "-"}</td>
                  <td className="py-1">{run.latency_ms ?? "-"}</td>
                  <td className={run.ok ? "py-1 text-emerald-400" : "py-1 text-ember"}>{run.ok ? "ok" : (run.note ?? "failed")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-2 text-xs text-mist">No sync has been recorded yet. The scheduled function runs every 6 hours.</p>
        )}
      </section>

      <section className="panel p-5">
        <h2 className="text-sm font-semibold">{dict.admin.syncLog}</h2>
        {logs.length ? (
          <ul className="mt-3 space-y-1 font-mono text-[11px] text-mist">
            {logs.map((entry, index) => (
              <li key={`${entry.at}-${index}`}>
                {entry.at} [{entry.level}] {entry.scope}: {entry.message}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-mist">{dict.admin.noLogs}</p>
        )}
      </section>
    </div>
  );
}
