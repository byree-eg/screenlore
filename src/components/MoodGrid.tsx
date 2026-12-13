import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { MOODS } from "@/lib/moods";

export function MoodGrid({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section className="mt-12">
      <h2 className="text-lg font-semibold sm:text-xl">{dict.moods.title}</h2>
      <p className="mt-1 text-sm text-mist">{dict.moods.subtitle}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {MOODS.map((mood) => (
          <Link
            key={mood.slug}
            href={`/${locale}/mood/${mood.slug}`}
            className="glass flex flex-col gap-2 rounded-2xl p-4 transition hover:border-gold/60 hover:bg-white/5"
          >
            <span aria-hidden className="text-2xl">{mood.emoji}</span>
            <span className="text-sm font-medium leading-snug">{dict.moods[mood.labelKey]}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
