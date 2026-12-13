import { IconStar } from "@/components/icons";
import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { genreLabel } from "@/lib/i18n/dictionaries";
import type { MediaItem } from "@/lib/types";

export function Hero({ item, locale, dict }: { item: MediaItem; locale: Locale; dict: Dictionary }) {
  const href = `/${locale}/${item.type === "movie" ? "movie" : "tv"}/${item.source === "tvmaze" ? item.id : item.sourceId}`;
  return (
    <section className="relative overflow-hidden rounded-b-[28px] border-b border-line/60">
      <div className="absolute inset-0">
        {item.backdrop ? (
          <Image src={item.backdrop} alt="" fill priority sizes="100vw" className="object-cover object-top opacity-70" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-e from-ink/80 via-transparent to-transparent" />
      </div>
      <div className="relative mx-auto flex max-w-7xl flex-col justify-end px-4 pb-10 pt-28 sm:px-6 sm:pb-14 sm:pt-36">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{dict.home.heroKicker}</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">{item.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-mist">
          {item.year ? <span className="chip">{item.year}</span> : null}
          {typeof item.rating === "number" && item.rating > 0 ? <span className="chip inline-flex items-center gap-1"><IconStar /> {item.rating.toFixed(1)}</span> : null}
          {item.type === "tv" ? <span className="chip">TV</span> : null}
          {item.genres.slice(0, 3).map((genre) => (
            <span key={genre} className="chip">
              {genreLabel(locale, genre)}
            </span>
          ))}
        </div>
        {item.overview ? <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/80 line-clamp-3">{item.overview}</p> : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={href} className="btn-primary">
            {dict.actions.discoverMore}
          </Link>
          {item.trailerKey ? (
            <a
              href={`https://www.youtube.com/watch?v=${item.trailerKey}`}
              target="_blank"
              rel="noreferrer noopener"
              className="btn-ghost"
            >
              {dict.actions.watchTrailer}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
