"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Suggestion {
  id: string;
  title: string;
  year?: number;
}

export function ComparePicker({
  locale,
  first,
  second,
  labels,
}: {
  locale: string;
  first?: string;
  second?: string;
  labels: { first: string; second: string; cta: string };
}) {
  const router = useRouter();
  const [firstValue, setFirstValue] = useState(first ?? "");
  const [secondValue, setSecondValue] = useState(second ?? "");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [target, setTarget] = useState<"first" | "second" | null>(null);

  useEffect(() => {
    const query = target === "first" ? firstValue : target === "second" ? secondValue : "";
    if (!query || query.length < 2) return;
    const controller = new AbortController();
    fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { items: [] }))
      .then((data) => setSuggestions(data.items ?? []))
      .catch(() => setSuggestions([]));
    return () => controller.abort();
  }, [firstValue, secondValue, target]);

  return (
    <div className="panel space-y-4 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-mist">
          <span className="mb-1 block">{labels.first}</span>
          <input
            value={firstValue}
            onChange={(event) => {
              setTarget("first");
              setFirstValue(event.target.value);
              setSuggestions([]);
            }}
            className="w-full rounded-xl border border-line bg-white/5 px-3 py-2 text-sm text-cream focus:border-gold focus:outline-none"
          />
        </label>
        <label className="block text-xs text-mist">
          <span className="mb-1 block">{labels.second}</span>
          <input
            value={secondValue}
            onChange={(event) => {
              setTarget("second");
              setSecondValue(event.target.value);
              setSuggestions([]);
            }}
            className="w-full rounded-xl border border-line bg-white/5 px-3 py-2 text-sm text-cream focus:border-gold focus:outline-none"
          />
        </label>
      </div>

      {suggestions.length && target ? (
        <ul className="max-h-52 overflow-y-auto rounded-xl border border-line bg-panel-2 text-sm">
          {suggestions.slice(0, 6).map((suggestion) => (
            <li key={suggestion.id}>
              <button
                type="button"
                onClick={() => {
                  if (target === "first") setFirstValue(suggestion.title);
                  else setSecondValue(suggestion.title);
                  setSuggestions([]);
                  setTarget(null);
                }}
                className="flex w-full items-center justify-between px-3 py-2 text-start hover:bg-white/5"
              >
                <span>{suggestion.title}</span>
                <span className="text-xs text-mist">{suggestion.year ?? ""}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <button
        type="button"
        onClick={() => {
          const params = new URLSearchParams();
          if (firstValue) params.set("first", firstValue);
          if (secondValue) params.set("second", secondValue);
          router.push(`/${locale}/compare?${params.toString()}`);
        }}
        className="btn-primary text-sm"
      >
        {labels.cta}
      </button>
    </div>
  );
}
