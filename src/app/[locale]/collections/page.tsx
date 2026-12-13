import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { COLLECTIONS } from "@/lib/collections";
import { Ririi } from "@/components/Ririi";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.collections.title, description: dict.collections.subtitle };
}

export default async function CollectionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div aria-hidden className="pointer-events-none absolute end-2 top-2 hidden h-44 select-none lg:block">
        <Ririi variant="gems" className="h-full w-auto" />
      </div>
      <h1 className="text-2xl font-semibold sm:text-3xl">{dict.collections.title}</h1>
      <p className="mt-1 text-sm text-mist">{dict.collections.subtitle}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {COLLECTIONS.map((collection) => (
          <Link key={collection.slug} href={`/${locale}/collections/${collection.slug}`} className="panel p-5 transition hover:border-gold/60">
            <h2 className="text-base font-semibold">{collection.title[locale]}</h2>
            <p className="mt-1 text-sm text-mist">{collection.description[locale]}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
