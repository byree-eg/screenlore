import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { FilterForm } from "@/components/FilterForm";
import { MediaCard } from "@/components/MediaCard";
import type { SearchFilters } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.discover.title, description: dict.discover.subtitle };
}

export default async function DiscoverPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const query = await searchParams;

  const pick = (name: string) => {
    const value = query[name];
    return Array.isArray(value) ? value[0] : value;
  };

  const filters: SearchFilters = {
    type: pick("type") === "tv" ? "tv" : "movie",
    genre: pick("genre"),
    yearFrom: Number(pick("yearFrom")) || undefined,
    yearTo: Number(pick("yearTo")) || undefined,
    minRating: Number(pick("minRating")) || undefined,
    language: pick("language"),
    person: pick("person"),
    sort: (pick("sort") as SearchFilters["sort"]) ?? "popularity",
    page: Number(pick("page")) || 1,
  };

  const keyword = pick("q");
  const result = keyword ? await catalog.search(keyword, filters.page) : await catalog.discover(filters);
  const filtered = keyword
    ? result.items.filter((item) => (filters.type === "tv" ? item.type === "tv" : item.type === "movie"))
    : result.items;

  const initial: Record<string, string> = {
    q: keyword ?? "",
    type: filters.type === "tv" ? "tv" : "movie",
    genre: filters.genre ?? "",
    yearFrom: filters.yearFrom ? String(filters.yearFrom) : "",
    yearTo: filters.yearTo ? String(filters.yearTo) : "",
    minRating: filters.minRating ? String(filters.minRating) : "",
    language: filters.language ?? "",
    person: filters.person ?? "",
    sort: filters.sort ?? "popularity",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">{dict.discover.title}</h1>
      <p className="mt-1 text-sm text-mist">{dict.discover.subtitle}</p>
      <div className="mt-6">
        <FilterForm locale={locale} dict={dict} initial={initial} />
      </div>
      <p className="mt-4 text-xs text-mist">{dict.discover.personHint}</p>

      {filtered.length ? (
        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {filtered.map((item) => (
            <MediaCard key={item.id} item={item} locale={locale} />
          ))}
        </div>
      ) : (
        <p className="mt-6 text-sm text-mist">{dict.discover.empty}</p>
      )}
    </div>
  );
}
