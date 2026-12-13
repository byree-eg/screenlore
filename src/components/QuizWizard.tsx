"use client";

import { useMemo, useState } from "react";
import { writeState } from "@/lib/client/storage";
import { GENRE_KEYS } from "@/lib/genres";
import { GenreIcon, MoodIcon } from "@/components/icons";
import { genreLabel, type Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { MOODS } from "@/lib/moods";
import { ScoredGrid } from "@/components/ScoredGrid";
import type { ScoredItem, TasteProfile } from "@/lib/types";

interface Results {
  ok: boolean;
  reason?: string;
  movies: ScoredItem[];
  shows: ScoredItem[];
  hidden: ScoredItem[];
  fresh: ScoredItem[];
  similar: ScoredItem[];
  unexpected: ScoredItem[];
}

const LANGUAGES = [
  { code: "en", label: "English / إنجليزي" },
  { code: "ar", label: "العربية" },
  { code: "fr", label: "Français" },
  { code: "es", label: "Español" },
  { code: "ko", label: "한국어" },
  { code: "ja", label: "日本語" },
  { code: "hi", label: "हिन्दी" },
  { code: "tr", label: "Türkçe" },
];

const TOTAL_STEPS = 12;

export function QuizWizard({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [step, setStep] = useState(0);
  const [genres, setGenres] = useState<string[]>([]);
  const [type, setType] = useState<"movie" | "tv" | "both">("both");
  const [era, setEra] = useState<"new" | "classic" | "any">("any");
  const [likedTitles, setLikedTitles] = useState<string[]>(["", "", ""]);
  const [pace, setPace] = useState<"fast" | "slow" | "any">("any");
  const [twist, setTwist] = useState<boolean | null>(null);
  const [mystery, setMystery] = useState<boolean | null>(null);
  const [languages, setLanguages] = useState<string[]>([]);
  const [ageLimit, setAgeLimit] = useState(0);
  const [discovery, setDiscovery] = useState<"popular" | "hidden" | "any">("any");
  const [maxRuntime, setMaxRuntime] = useState(0);
  const [moods, setMoods] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Results | null>(null);
  const [error, setError] = useState<string | null>(null);

  const progress = useMemo(() => Math.round(((step + 1) / TOTAL_STEPS) * 100), [step]);

  function toggle(list: string[], value: string): string[] {
    return list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];
  }

  async function submit() {
    const profile: TasteProfile = {
      genres,
      type,
      era,
      likedTitles: likedTitles.map((title) => title.trim()).filter(Boolean),
      liked: [],
      pace,
      twist: twist === true,
      mystery: mystery === true,
      languages,
      ageLimit: ageLimit || undefined,
      discovery,
      maxRuntime: maxRuntime || undefined,
      moods,
    };
    writeState({ profile });
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profile, locale, limit: 10 }),
      });
      const data = (await response.json()) as Results;
      if (!response.ok || !data.ok) {
        setError(data.reason === "catalog_not_configured" ? dict.errors.providerTitle : dict.errors.generic);
        setResults(null);
      } else {
        setResults(data);
      }
    } catch {
      setError(dict.errors.generic);
    } finally {
      setLoading(false);
      if (typeof document !== "undefined") {
        requestAnimationFrame(() => document.getElementById("quiz-results")?.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    }
  }

  const canAdvance = step !== 0 || genres.length > 0;

  return (
    <div>
      <div className="panel p-5 sm:p-7">
        <div className="flex items-center justify-between text-xs text-mist">
          <span>{dict.quiz.kicker}</span>
          <span>
            {step + 1} / {TOTAL_STEPS}
          </span>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-violet to-gold transition-all" style={{ width: `${progress}%` }} />
        </div>

        <div className="mt-6 min-h-[260px]">
          {step === 0 ? (
            <Question title={dict.quiz.q1} hint={dict.quiz.q1hint}>
              <div className="flex flex-wrap gap-2">
                {GENRE_KEYS.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setGenres(toggle(genres, genre))}
                    className={`chip !px-3 !py-2 ${genres.includes(genre) ? "!border-gold !text-cream" : ""}`}
                    aria-pressed={genres.includes(genre)}
                  >
                    <GenreIcon genre={genre} className="h-3.5 w-3.5 shrink-0 opacity-80" />
                    {genreLabel(locale, genre)}
                  </button>
                ))}
              </div>
            </Question>
          ) : null}

          {step === 1 ? (
            <Question title={dict.quiz.q2}>
              <Choices
                value={type}
                onChange={(value) => setType(value as typeof type)}
                options={[
                  { value: "movie", label: dict.discover.movie },
                  { value: "tv", label: dict.discover.tv },
                  { value: "both", label: dict.discover.both },
                ]}
              />
            </Question>
          ) : null}

          {step === 2 ? (
            <Question title={dict.quiz.q3}>
              <Choices
                value={era}
                onChange={(value) => setEra(value as typeof era)}
                options={[
                  { value: "new", label: "2018 →" },
                  { value: "classic", label: "≤ 2005" },
                  { value: "any", label: dict.discover.any },
                ]}
              />
            </Question>
          ) : null}

          {step === 3 ? (
            <Question title={dict.quiz.q4} hint={dict.quiz.q4hint}>
              <div className="grid gap-2 sm:grid-cols-3">
                {likedTitles.map((title, index) => (
                  <input
                    key={index}
                    value={title}
                    onChange={(event) => {
                      const next = [...likedTitles];
                      next[index] = event.target.value;
                      setLikedTitles(next);
                    }}
                    placeholder={`${index + 1}`}
                    className="rounded-xl border border-line bg-white/5 px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  />
                ))}
              </div>
            </Question>
          ) : null}

          {step === 4 ? (
            <Question title={dict.quiz.q5}>
              <Choices
                value={pace}
                onChange={(value) => setPace(value as typeof pace)}
                options={[
                  { value: "fast", label: dict.moods.exciting },
                  { value: "slow", label: dict.moods.emotional },
                  { value: "any", label: dict.discover.any },
                ]}
              />
            </Question>
          ) : null}

          {step === 5 ? (
            <Question title={dict.quiz.q6}>
              <Choices
                value={twist === null ? "" : twist ? "yes" : "no"}
                onChange={(value) => setTwist(value === "yes")}
                options={[
                  { value: "yes", label: "yes" },
                  { value: "no", label: "—" },
                ]}
              />
            </Question>
          ) : null}

          {step === 6 ? (
            <Question title={dict.quiz.q7}>
              <Choices
                value={mystery === null ? "" : mystery ? "yes" : "no"}
                onChange={(value) => setMystery(value === "yes")}
                options={[
                  { value: "yes", label: "yes" },
                  { value: "no", label: "—" },
                ]}
              />
            </Question>
          ) : null}

          {step === 7 ? (
            <Question title={dict.quiz.q8}>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((language) => (
                  <button
                    key={language.code}
                    type="button"
                    onClick={() => setLanguages(toggle(languages, language.code))}
                    className={`chip !px-3 !py-2 ${languages.includes(language.code) ? "!border-gold !text-cream" : ""}`}
                    aria-pressed={languages.includes(language.code)}
                  >
                    {language.label}
                  </button>
                ))}
              </div>
            </Question>
          ) : null}

          {step === 8 ? (
            <Question title={dict.quiz.q9}>
              <Choices
                value={String(ageLimit)}
                onChange={(value) => setAgeLimit(Number(value))}
                options={[
                  { value: "0", label: dict.discover.any },
                  { value: "2", label: "PG / TV-PG" },
                  { value: "3", label: "PG-13 / TV-14" },
                  { value: "4", label: "R / TV-MA" },
                ]}
              />
            </Question>
          ) : null}

          {step === 9 ? (
            <Question title={dict.quiz.q10}>
              <Choices
                value={discovery}
                onChange={(value) => setDiscovery(value as typeof discovery)}
                options={[
                  { value: "popular", label: dict.home.popularWeek },
                  { value: "hidden", label: dict.home.hiddenGems },
                  { value: "any", label: dict.discover.any },
                ]}
              />
            </Question>
          ) : null}

          {step === 10 ? (
            <Question title={dict.quiz.q11}>
              <Choices
                value={String(maxRuntime)}
                onChange={(value) => setMaxRuntime(Number(value))}
                options={[
                  { value: "0", label: dict.discover.any },
                  { value: "90", label: "≤ 90" },
                  { value: "120", label: "≤ 120" },
                  { value: "150", label: "≤ 150" },
                ]}
              />
            </Question>
          ) : null}

          {step === 11 ? (
            <Question title={dict.quiz.q12}>
              <div className="flex flex-wrap gap-2">
                {MOODS.map((mood) => (
                  <button
                    key={mood.slug}
                    type="button"
                    onClick={() => setMoods(toggle(moods, mood.slug))}
                    className={`chip !px-3 !py-2 ${moods.includes(mood.slug) ? "!border-gold !text-cream" : ""}`}
                    aria-pressed={moods.includes(mood.slug)}
                  >
                    <MoodIcon slug={mood.slug} className="h-4 w-4 shrink-0 opacity-85" />
                    {dict.moods[mood.labelKey]}
                  </button>
                ))}
              </div>
            </Question>
          ) : null}
        </div>

        {step === 0 && !genres.length ? <p className="mt-3 text-xs text-ember">{dict.quiz.needGenres}</p> : null}

        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0} className="btn-ghost text-sm disabled:opacity-40">
            {dict.actions.back}
          </button>
          <div className="flex items-center gap-2">
            {step > 0 && step < TOTAL_STEPS - 1 ? (
              <button type="button" onClick={() => setStep((value) => value + 1)} className="text-xs text-mist hover:text-cream">
                {dict.actions.skip}
              </button>
            ) : null}
            {step < TOTAL_STEPS - 1 ? (
              <button type="button" onClick={() => setStep((value) => value + 1)} disabled={!canAdvance} className="btn-primary text-sm disabled:opacity-40">
                {dict.actions.next}
              </button>
            ) : (
              <button type="button" onClick={submit} disabled={loading || !canAdvance} className="btn-primary text-sm disabled:opacity-40">
                {loading ? dict.labels.loading : dict.quiz.resultsTitle}
              </button>
            )}
          </div>
        </div>
      </div>

      {error ? <p className="mt-4 rounded-xl border border-ember/40 bg-ember/10 p-3 text-sm text-ember">{error}</p> : null}

      <div id="quiz-results">
        {results ? (
          <div className="mt-10 space-y-10">
            <p className="text-xs text-mist">{dict.quiz.scoreNote}</p>
            {results.movies.length ? (
              <section>
                <h2 className="mb-4 text-lg font-semibold">{dict.quiz.topMovies}</h2>
                <ScoredGrid entries={results.movies} locale={locale} compatibilityLabel={dict.labels.compatibility} />
              </section>
            ) : null}
            {results.shows.length ? (
              <section>
                <h2 className="mb-4 text-lg font-semibold">{dict.quiz.topTV}</h2>
                <ScoredGrid entries={results.shows} locale={locale} compatibilityLabel={dict.labels.compatibility} />
              </section>
            ) : null}
            {results.fresh.length ? (
              <section>
                <h2 className="mb-4 text-lg font-semibold">{dict.quiz.freshPicks}</h2>
                <ScoredGrid entries={results.fresh} locale={locale} compatibilityLabel={dict.labels.compatibility} />
              </section>
            ) : null}
            {results.hidden.length ? (
              <section>
                <h2 className="mb-4 text-lg font-semibold">{dict.quiz.hiddenGems}</h2>
                <ScoredGrid entries={results.hidden} locale={locale} compatibilityLabel={dict.labels.compatibility} />
              </section>
            ) : null}
            {results.similar.length ? (
              <section>
                <h2 className="mb-4 text-lg font-semibold">{dict.quiz.similarToLiked}</h2>
                <ScoredGrid entries={results.similar} locale={locale} compatibilityLabel={dict.labels.compatibility} />
              </section>
            ) : null}
            {results.unexpected.length ? (
              <section>
                <h2 className="mb-4 text-lg font-semibold">{dict.quiz.unexpected}</h2>
                <ScoredGrid entries={results.unexpected} locale={locale} compatibilityLabel={dict.labels.compatibility} />
              </section>
            ) : null}
            {!results.movies.length && !results.shows.length ? <p className="text-sm text-mist">{dict.quiz.noResults}</p> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Question({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
      {hint ? <p className="mt-1 text-sm text-mist">{hint}</p> : null}
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Choices({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={`rounded-xl border px-4 py-2 text-sm transition ${
            value === option.value ? "border-gold bg-gold/10 text-cream" : "border-line bg-white/5 text-mist hover:text-cream"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
