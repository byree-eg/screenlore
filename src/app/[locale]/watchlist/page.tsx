import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { WatchlistClient } from "@/components/WatchlistClient";
import { Ririi } from "@/components/Ririi";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.watchlist.title, robots: { index: false, follow: true } };
}

export default async function WatchlistPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div aria-hidden className="pointer-events-none absolute end-4 top-4 hidden h-40 select-none lg:block">
        <Ririi variant="watchlist" className="h-full w-auto" />
      </div>
      <h1 className="text-2xl font-semibold sm:text-3xl">{dict.watchlist.title}</h1>
      <p className="mt-1 text-sm text-mist">{dict.watchlist.subtitle}</p>
      <div className="mt-6">
        <WatchlistClient locale={locale} empty={dict.watchlist.empty} />
      </div>
    </div>
  );
}
