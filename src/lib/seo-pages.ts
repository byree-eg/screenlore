import type { SearchFilters } from "@/lib/types";

export interface SeoPage {
  slug: string;
  kind: "best" | "movies-like";
  /** What the page asks the provider for. */
  filters?: SearchFilters;
  /** For /movies-like/: the title whose audience we are borrowing. */
  seed?: string;
  en: { title: string; heading: string; intro: string };
  ar: { title: string; heading: string; intro: string };
}

/**
 * Landing pages that exist because people search this way. Every one is filled
 * from live catalogue data; nothing here invents a title or a rating.
 */
export const SEO_PAGES: SeoPage[] = [
  {
    slug: "thriller-2026",
    kind: "best",
    filters: { type: "movie", genre: "thriller", yearFrom: 2026, sort: "rating" },
    en: {
      title: "Best thrillers of 2026",
      heading: "Best thrillers of 2026",
      intro: "Thrillers released in 2026, ordered by audience rating. The list comes straight from the catalogue and refreshes as new titles land.",
    },
    ar: {
      title: "أفضل أفلام الإثارة في 2026",
      heading: "أفضل أفلام الإثارة في 2026",
      intro: "أفلام إثارة صدرت في 2026، مرتبة بتقييم الجمهور. القائمة جاية من الكاتالوج مباشرة وبتتحدث لما ينزل جديد.",
    },
  },
  {
    slug: "tv-this-month",
    kind: "best",
    filters: { type: "tv", sort: "popularity" },
    en: {
      title: "TV series people are watching this month",
      heading: "Series worth starting this month",
      intro: "The series drawing the most attention right now, ordered by current popularity.",
    },
    ar: {
      title: "مسلسلات الناس بتتفرج عليها الشهر ده",
      heading: "مسلسلات تستاهل تبدأها الشهر ده",
      intro: "أكتر المسلسلات اللي بتاخد انتباه الناس دلوقتي، مرتبة بالشعبية الحالية.",
    },
  },
  {
    slug: "sci-fi",
    kind: "best",
    filters: { type: "movie", genre: "science-fiction", sort: "rating", minRating: 6.5 },
    en: {
      title: "Best sci-fi films",
      heading: "Best science fiction films",
      intro: "Science fiction with a solid audience score, ordered by rating rather than release date.",
    },
    ar: {
      title: "أفضل أفلام الخيال العلمي",
      heading: "أفضل أفلام الخيال العلمي",
      intro: "خيال علمي بتقييم جمهور معقول، مرتب بالتقييم مش بتاريخ الصدور.",
    },
  },
  {
    slug: "mystery-series",
    kind: "best",
    filters: { type: "tv", genre: "mystery", sort: "rating" },
    en: {
      title: "Best mystery series",
      heading: "Best mystery series",
      intro: "Mystery series ranked by rating, for the nights you want a puzzle rather than a plot.",
    },
    ar: {
      title: "أفضل مسلسلات الغموض",
      heading: "أفضل مسلسلات الغموض",
      intro: "مسلسلات غموض مرتبة بالتقييم، لليالي اللي عايز فيها لغز مش مجرد حكاية.",
    },
  },
  {
    slug: "interstellar",
    kind: "movies-like",
    seed: "Interstellar",
    en: {
      title: "Movies like Interstellar",
      heading: "Movies like Interstellar",
      intro: "Titles the catalogue relates to Interstellar, plus science fiction picks with the same pull toward big ideas.",
    },
    ar: {
      title: "أفلام شبه Interstellar",
      heading: "أفلام شبه Interstellar",
      intro: "أفلام الكاتالوج بيربطها بـInterstellar، ومعاها اختيارات خيال علمي بنفس الجذب للأفكار الكبيرة.",
    },
  },
];

export function findSeoPage(kind: SeoPage["kind"], slug: string): SeoPage | undefined {
  return SEO_PAGES.find((page) => page.kind === kind && page.slug === slug);
}
