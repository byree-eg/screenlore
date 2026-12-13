"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useLocalState } from "@/lib/client/storage";
import { scoreItem } from "@/lib/recommend";
import type { Locale } from "@/lib/i18n/config";
import type { MediaItem } from "@/lib/types";

export function WhyThis({
  item,
  locale,
  title,
  emptyBody,
  cta,
}: {
  item: MediaItem;
  locale: Locale;
  title: string;
  emptyBody: string;
  cta: string;
}) {
  const { state } = useLocalState();

  const scored = useMemo(() => {
    if (!state.profile) return null;
    const profile = { ...state.profile, feedback: state.feedback };
    const result = scoreItem(item, profile, locale);
    return {
      reasons: result.reasons,
      compatibility: Math.max(1, Math.min(99, Math.round((result.score / 30) * 100))),
    };
  }, [state.profile, state.feedback, item, locale]);

  return (
    <section className="panel mt-6 p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      {scored ? (
        <>
          <p className="mt-2 text-sm text-mist">
            <span className="font-semibold text-cream">{scored.compatibility}%</span>
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-cream/85">
            {scored.reasons.slice(0, 5).map((reason) => (
              <li key={reason}>· {reason}</li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm text-mist">{emptyBody}</p>
          <Link href={`/${locale}/find`} className="btn-ghost mt-4 text-sm">
            {cta}
          </Link>
        </>
      )}
    </section>
  );
}
