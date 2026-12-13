import { IconStar } from "@/components/icons";
import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { genreLabel, type Dictionary } from "@/lib/i18n/dictionaries";
import type { MediaItem } from "@/lib/types";
import { MediaRow } from "@/components/MediaRow";
import { WatchlistButton } from "@/components/WatchlistButton";
import { WhyThis } from "@/components/WhyThis";

export function TitleView({
  item,
  similar,
  locale,
  dict,
}: {
  item: MediaItem;
  similar: MediaItem[];
  locale: Locale;
  dict: Dictionary;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": item.type === "movie" ? "Movie" : "TVSeries",
    name: item.title,
    alternateName: item.originalTitle,
    description: item.overview,
    genre: item.genres.map((genre) => genreLabel(locale, genre)),
    ...(item.year ? { datePublished: item.releaseDate ?? String(item.year) } : {}),
    ...(typeof item.rating === "number"
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: item.rating, bestRating: 10, ratingCount: item.ratingCount ?? 1 } }
      : {}),
    ...(item.poster ? { image: item.poster } : {}),
    ...(item.people.filter((person) => person.role !== "cast").length
      ? { director: item.people.filter((person) => person.role !== "cast").map((person) => ({ "@type": "Person", name: person.name })) }
      : {}),
    ...(item.people.filter((person) => person.role === "cast").length
      ? { actor: item.people.filter((person) => person.role === "cast").slice(0, 8).map((person) => ({ "@type": "Person", name: person.name })) }
      : {}),
  };

  const directors = item.people.filter((person) => person.role === "director");
  const creators = item.people.filter((person) => person.role === "creator");
  const cast = item.people.filter((person) => person.role === "cast");

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="relative">
        <div className="absolute inset-0 h-72 overflow-hidden sm:h-96">
          {item.backdrop ? (
            <Image src={item.backdrop} alt="" fill priority sizes="100vw" className="object-cover object-top opacity-50" />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pt-28 sm:px-6 sm:pt-40">
          <div className="flex flex-col gap-6 sm:flex-row">
            <div className="relative aspect-[2/3] w-32 shrink-0 overflow-hidden rounded-2xl border border-line poster-shadow sm:w-48">
              {item.poster ? (
                <Image src={item.poster} alt={item.title} fill sizes="200px" className="object-cover" />
              ) : (
                <div className="grid h-full place-items-center p-2 text-center text-xs text-mist">{item.title}</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{item.title}</h1>
              {item.originalTitle && item.originalTitle !== item.title ? (
                <p className="mt-1 text-sm text-mist">{item.originalTitle}</p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {item.year ? <span className="chip">{item.year}</span> : null}
                {typeof item.rating === "number" && item.rating > 0 ? (
                  <span className="chip">
                    <IconStar /> {item.rating.toFixed(1)}
                    {item.ratingCount ? ` · ${item.ratingCount.toLocaleString()} ${dict.labels.votes}` : ""}
                  </span>
                ) : null}
                {item.ageRating ? <span className="chip">{item.ageRating}</span> : null}
                {item.runtime ? (
                  <span className="chip">
                    {item.runtime} {dict.labels.minutes}
                  </span>
                ) : null}
                {item.seasons ? (
                  <span className="chip">
                    {item.seasons} {dict.labels.seasons}
                  </span>
                ) : null}
                {item.episodes ? (
                  <span className="chip">
                    {item.episodes} {dict.labels.episodes}
                  </span>
                ) : null}
                {item.genres.map((genre) => (
                  <Link key={genre} href={`/${locale}/discover?genre=${genre}`} className="chip hover:border-gold hover:text-cream">
                    {genreLabel(locale, genre)}
                  </Link>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <WatchlistButton item={item} addLabel={dict.actions.addToWatchlist} addedLabel={dict.actions.inWatchlist} />
                {item.trailerKey ? (
                  <a
                    href={`https://www.youtube.com/watch?v=${item.trailerKey}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn-ghost text-sm"
                  >
                    {dict.actions.watchTrailer}
                  </a>
                ) : null}
                <Link href={`/${locale}/compare?first=${item.id}`} className="btn-ghost text-sm">
                  {dict.nav.compare}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[2fr_1fr]">
        <div>
          {item.overview ? (
            <section>
              <h2 className="text-base font-semibold">{dict.labels.overview}</h2>
              <p className="mt-2 text-sm leading-relaxed text-cream/85">{item.overview}</p>
            </section>
          ) : null}

          <WhyThis
            item={item}
            locale={locale}
            title={dict.labels.whyWatch}
            emptyBody={dict.home.noProfileBody}
            cta={dict.home.startInterview}
          />

          {item.trailerKey ? (
            <section className="mt-6">
              <h2 className="text-base font-semibold">{dict.labels.trailer}</h2>
              <div className="mt-3 aspect-video overflow-hidden rounded-2xl border border-line">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${item.trailerKey}`}
                  title={`${item.title} — ${dict.labels.trailer}`}
                  allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  className="h-full w-full"
                />
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-5">
          <section className="panel p-4">
            <h2 className="text-sm font-semibold">{dict.labels.whereToWatch}</h2>
            {item.providers && item.providers.length ? (
              <ul className="mt-3 space-y-2">
                {item.providers.slice(0, 8).map((provider) => (
                  <li key={`${provider.name}-${provider.kind}`} className="flex items-center gap-2 text-sm">
                    {provider.logo ? <Image src={provider.logo} alt="" width={24} height={24} className="rounded" /> : null}
                    <span>{provider.name}</span>
                    <span className="ms-auto text-[11px] uppercase tracking-wide text-mist">{provider.kind}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-mist">{dict.labels.noProviders}</p>
            )}
          </section>

          {directors.length || creators.length ? (
            <section className="panel p-4">
              <h2 className="text-sm font-semibold">{item.type === "movie" ? dict.labels.director : dict.labels.creator}</h2>
              <p className="mt-2 text-sm text-cream/85">{[...directors, ...creators].map((person) => person.name).join(" · ")}</p>
            </section>
          ) : null}

          {cast.length ? (
            <section className="panel p-4">
              <h2 className="text-sm font-semibold">{dict.labels.cast}</h2>
              <ul className="mt-2 space-y-1 text-sm text-cream/85">
                {cast.slice(0, 8).map((person) => (
                  <li key={person.id}>
                    {person.name}
                    {person.character ? <span className="text-mist"> — {person.character}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="panel p-4 text-xs text-mist">
            <p>
              {dict.labels.source}: {item.source === "tmdb" ? "TMDB" : "TVmaze"}
            </p>
            {item.language ? (
              <p className="mt-1">
                {dict.labels.language}: {item.language}
              </p>
            ) : null}
            {item.country ? (
              <p className="mt-1">
                {dict.labels.country}: {item.country}
              </p>
            ) : null}
          </section>
        </aside>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <MediaRow title={dict.labels.similar} items={similar} locale={locale} />
      </div>
    </article>
  );
}
