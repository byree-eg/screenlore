"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GENRE_KEYS } from "@/lib/genres";
import { genreLabel, type Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";

const inputClass =
  "w-full rounded-xl border border-line bg-white/5 px-3 py-2 text-sm text-cream placeholder:text-mist/60 focus:border-gold focus:outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs text-mist">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}

export function FilterForm({
  locale,
  dict,
  initial,
}: {
  locale: Locale;
  dict: Dictionary;
  initial: Record<string, string>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>({
    q: initial.q ?? "",
    type: initial.type ?? "movie",
    genre: initial.genre ?? "",
    yearFrom: initial.yearFrom ?? "",
    yearTo: initial.yearTo ?? "",
    minRating: initial.minRating ?? "",
    language: initial.language ?? "",
    person: initial.person ?? "",
    sort: initial.sort ?? "popularity",
  });

  function set(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [name, value] of Object.entries(values)) {
      if (value && value !== "any") params.set(name, value);
    }
    router.push(`/${locale}/discover?${params.toString()}`);
  }

  return (
    <form onSubmit={submit} className="panel grid gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4">
      <Field label={dict.discover.keyword}>
        <input value={values.q} onChange={(event) => set("q", event.target.value)} className={inputClass} />
      </Field>
      <Field label={dict.discover.type}>
        <select value={values.type} onChange={(event) => set("type", event.target.value)} className={inputClass}>
          <option value="movie">{dict.discover.movie}</option>
          <option value="tv">{dict.discover.tv}</option>
        </select>
      </Field>
      <Field label={dict.discover.genre}>
        <select value={values.genre} onChange={(event) => set("genre", event.target.value)} className={inputClass}>
          <option value="">{dict.discover.any}</option>
          {GENRE_KEYS.map((genre) => (
            <option key={genre} value={genre}>
              {genreLabel(locale, genre)}
            </option>
          ))}
        </select>
      </Field>
      <Field label={dict.discover.sort}>
        <select value={values.sort} onChange={(event) => set("sort", event.target.value)} className={inputClass}>
          <option value="popularity">{dict.discover.sortPopularity}</option>
          <option value="rating">{dict.discover.sortRating}</option>
          <option value="newest">{dict.discover.sortNewest}</option>
        </select>
      </Field>
      <Field label={dict.discover.yearFrom}>
        <input inputMode="numeric" value={values.yearFrom} onChange={(event) => set("yearFrom", event.target.value)} className={inputClass} />
      </Field>
      <Field label={dict.discover.yearTo}>
        <input inputMode="numeric" value={values.yearTo} onChange={(event) => set("yearTo", event.target.value)} className={inputClass} />
      </Field>
      <Field label={dict.discover.minRating}>
        <input inputMode="decimal" value={values.minRating} onChange={(event) => set("minRating", event.target.value)} className={inputClass} />
      </Field>
      <Field label={dict.discover.language}>
        <input value={values.language} onChange={(event) => set("language", event.target.value)} placeholder="en, ar, fr" className={inputClass} />
      </Field>
      <Field label={dict.discover.person}>
        <input value={values.person} onChange={(event) => set("person", event.target.value)} className={inputClass} />
      </Field>
      <div className="flex items-end gap-2">
        <button type="submit" className="btn-primary text-sm">
          {dict.actions.apply}
        </button>
        <button type="button" onClick={() => router.push(`/${locale}/discover`)} className="btn-ghost text-sm">
          {dict.actions.reset}
        </button>
      </div>
    </form>
  );
}
