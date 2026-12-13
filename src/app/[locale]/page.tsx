import Link from "next/link";
import { notFound } from "next/navigation";
import { catalog, catalogStatus } from "@/lib/catalog";
import { GENRE_KEYS } from "@/lib/genres";
import { isLocale } from "@/lib/i18n/config";
import { genreLabel, getDictionary } from "@/lib/i18n/dictionaries";
import { Hero } from "@/components/Hero";
import { MediaRow } from "@/components/MediaRow";
import { MoodGrid } from "@/components/MoodGrid";
import { PersonalPicks } from "@/components/PersonalPicks";
import { ContinueExploring } from "@/components/ContinueExploring";
import { ProviderNotice } from "@/components/ProviderNotice";
import { Ririi } from "@/components/Ririi";

export const revalidate = 1800;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const status = catalogStatus();

  const [trendingMovies, trendingShows, topMovies, bestShows, latest, upcoming, onAir, gems] = await Promise.all([
    catalog.trendingMovies(),
    catalog.trendingShows(),
    catalog.topRated("movie"),
    catalog.topRated("tv"),
    catalog.latest(),
    catalog.upcoming(),
    catalog.onTheAir(),
    catalog.hiddenGems("movie"),
  ]);

  const hero = trendingMovies[0] ?? trendingShows[0] ?? null;

  return (
    <div className="pb-6">
      <div className="relative">
        {hero ? <Hero item={hero} locale={locale} dict={dict} /> : null}
        <div aria-hidden className="pointer-events-none absolute bottom-6 end-6 hidden h-64 select-none xl:block">
          <Ririi variant="hero" className="h-full w-auto" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {!status.tmdb ? <ProviderNotice dict={dict} /> : null}

        <div className="mt-8">
          <PersonalPicks
            locale={locale}
            title={dict.home.aiPicks}
            emptyTitle={dict.home.noProfileTitle}
            emptyBody={dict.home.noProfileBody}
            cta={dict.home.startInterview}
          />
        </div>

        <MediaRow
          title={dict.home.trendingMovies}
          items={trendingMovies}
          locale={locale}
          seeAllHref={`/${locale}/discover?sort=popularity&type=movie`}
          seeAllLabel={dict.actions.seeAll}
        />
        <MediaRow
          title={dict.home.trendingTV}
          items={trendingShows}
          locale={locale}
          seeAllHref={`/${locale}/discover?sort=popularity&type=tv`}
          seeAllLabel={dict.actions.seeAll}
        />
        <MediaRow title={dict.home.latest} items={latest} locale={locale} seeAllHref={`/${locale}/discover?sort=newest`} seeAllLabel={dict.actions.seeAll} />
        <MediaRow title={dict.home.topRated} items={topMovies} locale={locale} seeAllHref={`/${locale}/discover?sort=rating`} seeAllLabel={dict.actions.seeAll} />
        <MediaRow title={dict.home.bestTV} items={bestShows} locale={locale} />
        <MediaRow title={dict.home.hiddenGems} items={gems} locale={locale} seeAllHref={`/${locale}/collections/hidden-gems`} seeAllLabel={dict.actions.seeAll} />
        <MediaRow title={dict.home.popularWeek} items={[...trendingMovies.slice(0, 8), ...trendingShows.slice(0, 8)]} locale={locale} />
        <MediaRow title={dict.home.comingSoon} items={upcoming} locale={locale} />
        <MediaRow title={dict.home.liveFrom} items={onAir} locale={locale} />
        <ContinueExploring locale={locale} title={dict.home.continueExploring} />

        <MoodGrid locale={locale} dict={dict} />

        <section className="mt-12">
          <h2 className="text-lg font-semibold sm:text-xl">{dict.home.browseGenre}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {GENRE_KEYS.map((genre) => (
              <Link key={genre} href={`/${locale}/discover?genre=${genre}`} className="chip hover:border-gold hover:text-cream">
                {genreLabel(locale, genre)}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
