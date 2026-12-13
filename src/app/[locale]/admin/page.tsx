import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ADMIN_COOKIE, adminEnabled, isValidToken } from "@/lib/admin";
import { catalogStatus } from "@/lib/catalog";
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
  ];

  const logs = recentLogs(25);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold">{dict.admin.title}</h1>
      <p className="text-xs text-mist">{dict.admin.note}</p>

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
