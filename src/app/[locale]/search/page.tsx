import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { MediaCard } from "@/components/MediaCard";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { q } = await searchParams;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return {
    title: q ? `${q} — ${dict.actions.search}` : dict.actions.search,
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { q = "", page = "1" } = await searchParams;
  const dict = getDictionary(locale);
  const result = await catalog.search(q, Number(page) || 1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">
        {dict.actions.search}
        {q ? <span className="text-mist"> — {q}</span> : null}
      </h1>
      {q ? (
        <p className="mt-1 text-sm text-mist">
          {result.items.length} {dict.labels.results}
        </p>
      ) : null}

      {result.items.length ? (
        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {result.items.map((item) => (
            <MediaCard key={item.id} item={item} locale={locale} />
          ))}
        </div>
      ) : (
        <p className="mt-6 text-sm text-mist">{q ? dict.discover.empty : dict.actions.searchPlaceholder}</p>
      )}

      {result.totalPages > 1 ? (
        <div className="mt-8 flex gap-3 text-sm">
          {Number(page) > 1 ? (
            <Link href={`/${locale}/search?q=${encodeURIComponent(q)}&page=${Number(page) - 1}`} className="btn-ghost text-sm">
              {dict.actions.back}
            </Link>
          ) : null}
          {Number(page) < Math.min(result.totalPages, 500) ? (
            <Link href={`/${locale}/search?q=${encodeURIComponent(q)}&page=${Number(page) + 1}`} className="btn-ghost text-sm">
              {dict.actions.next}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
