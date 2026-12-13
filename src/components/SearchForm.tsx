"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SearchForm({ locale, placeholder, label }: { locale: string; placeholder: string; label: string }) {
  const router = useRouter();
  const [value, setValue] = useState("");

  return (
    <form
      role="search"
      className="flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const query = value.trim();
        if (!query) return;
        router.push(`/${locale}/search?q=${encodeURIComponent(query)}`);
      }}
    >
      <label className="sr-only" htmlFor="site-search">
        {label}
      </label>
      <input
        id="site-search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="w-40 rounded-full border border-line bg-white/5 px-4 py-2 text-sm text-cream placeholder:text-mist/70 focus:border-gold focus:outline-none sm:w-56"
      />
      <button type="submit" className="btn-ghost !px-3 !py-2 text-sm">
        {label}
      </button>
    </form>
  );
}
