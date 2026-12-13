import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n/config";
import { genreLabel, getDictionary } from "@/lib/i18n/dictionaries";
import { ComparePicker } from "@/components/ComparePicker";
import type { MediaItem } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.compare.title, description: dict.compare.subtitle };
}

async function resolve(value: string | undefined): Promise<MediaItem | null> {
  if (!value) return null;
  if (/^(tmdb|tvmaze|movie|tv)-/.test(value)) return catalog.getById(value);
  const result = await catalog.search(value);
  return result.items[0] ?? null;
}

export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ first?: string; second?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { first, second } = await searchParams;
  const [a, b] = await Promise.all([resolve(first), resolve(second)]);

  const rows =
    a && b
      ? [
          { label: dict.labels.rating, left: a.rating ? `${a.rating.toFixed(1)}/10` : "—", right: b.rating ? `${b.rating.toFixed(1)}/10` : "—" },
          { label: dict.labels.year, left: String(a.year ?? "—"), right: String(b.year ?? "—") },
          { label: dict.labels.runtime, left: a.runtime ? `${a.runtime} ${dict.labels.minutes}` : "—", right: b.runtime ? `${b.runtime} ${dict.labels.minutes}` : "—" },
          {
            label: dict.labels.genres,
            left: a.genres.map((genre) => genreLabel(locale, genre)).join(", ") || "—",
            right: b.genres.map((genre) => genreLabel(locale, genre)).join(", ") || "—",
          },
          { label: dict.labels.language, left: a.language ?? "—", right: b.language ?? "—" },
          { label: dict.labels.ageRating, left: a.ageRating ?? "—", right: b.ageRating ?? "—" },
        ]
      : [];

  const shared = a && b ? a.genres.filter((genre) => b.genres.includes(genre)) : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">{dict.compare.title}</h1>
      <p className="mt-1 text-sm text-mist">{dict.compare.subtitle}</p>
      <div className="mt-6">
        <ComparePicker
          locale={locale}
          first={first}
          second={second}
          labels={{ first: dict.compare.first, second: dict.compare.second, cta: dict.actions.compareNow }}
        />
      </div>

      {a && b ? (
        <div className="mt-8 overflow-hidden rounded-2xl border border-line">
          <div className="grid grid-cols-3 bg-panel-2 text-sm">
            <div className="p-3" />
            <div className="border-s border-line p-3">
              <div className="flex items-center gap-3">
                {a.poster ? <Image src={a.poster} alt="" width={40} height={60} className="rounded" /> : null}
                <span className="font-medium">{a.title}</span>
              </div>
            </div>
            <div className="border-s border-line p-3">
              <div className="flex items-center gap-3">
                {b.poster ? <Image src={b.poster} alt="" width={40} height={60} className="rounded" /> : null}
                <span className="font-medium">{b.title}</span>
              </div>
            </div>
          </div>
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-3 border-t border-line text-sm">
              <div className="p-3 text-xs text-mist">{row.label}</div>
              <div className="border-s border-line p-3">{row.left}</div>
              <div className="border-s border-line p-3">{row.right}</div>
            </div>
          ))}
          <div className="border-t border-line p-3 text-sm">
            <p className="text-xs text-mist">{dict.compare.shared}</p>
            <p className="mt-1">{shared.length ? shared.map((genre) => genreLabel(locale, genre)).join(", ") : "—"}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
