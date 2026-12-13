"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { hydrate, useLocalState } from "@/lib/client/storage";
import { ScoredGrid } from "@/components/ScoredGrid";
import type { Locale } from "@/lib/i18n/config";
import type { ScoredItem } from "@/lib/types";

export function TonightClient({
  locale,
  emptyTitle,
  emptyBody,
  cta,
  compatibilityLabel,
  refreshLabel,
  providerMissing,
}: {
  locale: Locale;
  emptyTitle: string;
  emptyBody: string;
  cta: string;
  compatibilityLabel: string;
  refreshLabel: string;
  providerMissing: string;
}) {
  const { state } = useLocalState();
  const [picks, setPicks] = useState<ScoredItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const profile = state.profile;

  useEffect(() => {
    hydrate();
  }, []);

  const load = useCallback(() => {
    if (!profile) return;
    fetch("/api/recommend", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        profile: { ...profile, feedback: state.feedback, history: state.history },
        locale,
        limit: 12,
      }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.ok) {
          setError(data.reason === "catalog_not_configured" ? providerMissing : null);
          setPicks([]);
          return;
        }
        const pool: ScoredItem[] = [...(data.movies ?? []), ...(data.shows ?? [])];
        setError(null);
        setPicks(pool.sort(() => Math.random() - 0.5).slice(0, 3));
      })
      .catch(() => setPicks([]));
  }, [profile, state.feedback, state.history, locale, providerMissing]);

  useEffect(() => {
    load();
  }, [load, nonce]);

  if (!profile) {
    return (
      <div className="panel p-6">
        <h2 className="text-lg font-semibold">{emptyTitle}</h2>
        <p className="mt-1 text-sm text-mist">{emptyBody}</p>
        <Link href={`/${locale}/find`} className="btn-primary mt-4 text-sm">
          {cta}
        </Link>
      </div>
    );
  }

  return (
    <div>
      {error ? <p className="mb-4 rounded-xl border border-gold/30 bg-gold/5 p-3 text-sm text-gold">{error}</p> : null}
      {picks === null ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="skeleton h-72" />
          ))}
        </div>
      ) : (
        <ScoredGrid entries={picks} locale={locale} compatibilityLabel={compatibilityLabel} />
      )}
      <button type="button" onClick={() => setNonce((value) => value + 1)} className="btn-ghost mt-6 text-sm">
        {refreshLabel}
      </button>
    </div>
  );
}
