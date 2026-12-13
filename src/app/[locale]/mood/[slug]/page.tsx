import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { MOODS, moodBySlug, profileFromMood } from "@/lib/moods";
import { rankItems } from "@/lib/recommend";
import { ScoredGrid } from "@/components/ScoredGrid";
import { Ririi } from "@/components/Ririi";

export const revalidate = 3600;

export async function generateStaticParams() {
  return MOODS.flatMap((mood) => [
    { locale: "en", slug: mood.slug },
    { locale: "ar", slug: mood.slug },
  ]);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  const mood = moodBySlug(slug);
  if (!mood) return { title: dict.errors.notFoundTitle };
  return { title: dict.moods[mood.labelKey], description: dict.moods.subtitle };
}

export default async function MoodPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const mood = moodBySlug(slug);
  if (!mood) notFound();

  const profile = profileFromMood(null, slug);
  const [movies, shows] = await Promise.all([catalog.candidates(mood.genres, "movie"), catalog.candidates(mood.genres, "tv")]);
  const entries = rankItems([...movies, ...shows], profile, { locale, limit: 18 });

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div aria-hidden className="pointer-events-none absolute end-4 top-6 hidden h-44 select-none lg:block">
        <Ririi variant="mood" className="h-full w-auto" />
      </div>
      <p className="text-4xl" aria-hidden>
        {mood.emoji}
      </p>
      <h1 className="mt-3 text-3xl font-semibold">{dict.moods[mood.labelKey]}</h1>
      <p className="mt-2 text-sm text-mist">{dict.moods.subtitle}</p>
      <p className="mt-1 text-xs text-mist">{dict.quiz.scoreNote}</p>
      <div className="mt-8">
        {entries.length ? (
          <ScoredGrid entries={entries} locale={locale} compatibilityLabel={dict.labels.compatibility} />
        ) : (
          <p className="text-sm text-mist">{dict.quiz.noResults}</p>
        )}
      </div>
    </div>
  );
}
