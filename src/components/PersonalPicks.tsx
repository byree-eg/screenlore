"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { hydrate, useLocalState } from "@/lib/client/storage";
import { MediaRow } from "@/components/MediaRow";
import type { Locale } from "@/lib/i18n/config";
import type { ScoredItem } from "@/lib/types";

interface RecommendResponse {
  ok: boolean;
  movies: ScoredItem[];
  shows: ScoredItem[];
}

export function PersonalPicks({
  locale,
  title,
  emptyTitle,
  emptyBody,
  cta,
}: {
  locale: Locale;
  title: string;
  emptyTitle: string;
  emptyBody: string;
  cta: string;
}) {
  const { state } = useLocalState();
  const [entries, setEntries] = useState<ScoredItem[]>([]);
  const profile = state.profile;

  useEffect(() => {
    hydrate();
  }, []);

  useEffect(() => {
    if (!profile) return;
    const controller = new AbortController();
    fetch("/api/recommend", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profile: { ...profile, feedback: state.feedback }, locale, limit: 8 }),
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("request failed"))))
      .then((data: RecommendResponse) => {
        const merged = [...(data.movies ?? []), ...(data.shows ?? [])].sort((a, b) => b.compatibility - a.compatibility);
        setEntries(merged.slice(0, 10));
      })
      .catch(() => setEntries([]));
    return () => controller.abort();
  }, [profile, state.feedback, locale]);

  if (!profile) {
    return (
      <section className="mt-10 rounded-3xl border border-line bg-panel/70 p-6">
        <h2 className="text-lg font-semibold">{emptyTitle}</h2>
        <p className="mt-1 text-sm text-mist">{emptyBody}</p>
        <Link href={`/${locale}/find`} className="btn-primary mt-4 text-sm">
          {cta}
        </Link>
      </section>
    );
  }

  if (!entries.length) {
    return (
      <section className="mt-10">
        <h2 className="text-lg font-semibold sm:text-xl">{title}</h2>
        <div className="mt-3 flex gap-3 overflow-hidden">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="skeleton h-56 w-36 shrink-0" />
          ))}
        </div>
      </section>
    );
  }

  return <MediaRow title={title} scored={entries} locale={locale} />;
}
