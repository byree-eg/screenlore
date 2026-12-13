import type { MediaType } from "@/lib/types";

export interface Collection {
  slug: string;
  title: { en: string; ar: string };
  description: { en: string; ar: string };
  type: MediaType;
  genre?: string;
  minRating?: number;
  sort: "rating" | "popularity" | "newest";
  page?: number;
  seedTitle?: string;
  popularityBelow?: number;
}

export const COLLECTIONS: Collection[] = [
  {
    slug: "hidden-gems",
    title: { en: "Hidden gems", ar: "جواهر مخفية" },
    description: { en: "Highly rated films that most people never hear about.", ar: "أفلام تقييمها عالي ومحدش سمع عنها." },
    type: "movie",
    sort: "rating",
    minRating: 7.4,
    page: 2,
    popularityBelow: 60,
  },
  {
    slug: "best-thriller",
    title: { en: "Best thrillers", ar: "أفضل أفلام الإثارة" },
    description: { en: "The highest rated thrillers in the catalogue.", ar: "أعلى أفلام الإثارة تقييمًا في الكتالوج." },
    type: "movie",
    genre: "thriller",
    sort: "rating",
  },
  {
    slug: "best-sci-fi",
    title: { en: "Best sci-fi", ar: "أفضل الخيال العلمي" },
    description: { en: "Science fiction worth your evening.", ar: "خيال علمي يستاهل ليلتك." },
    type: "movie",
    genre: "science-fiction",
    sort: "rating",
  },
  {
    slug: "best-tv",
    title: { en: "Best shows", ar: "أفضل المسلسلات" },
    description: { en: "Shows with the strongest ratings right now.", ar: "المسلسلات الأعلى تقييمًا دلوقتي." },
    type: "tv",
    sort: "rating",
  },
  {
    slug: "new-this-month",
    title: { en: "New this month", ar: "جديد الشهر ده" },
    description: { en: "The newest releases in the catalogue.", ar: "أحدث الإصدارات في الكتالوج." },
    type: "movie",
    sort: "newest",
  },
  {
    slug: "like-interstellar",
    title: { en: "Movies like Interstellar", ar: "أفلام زي Interstellar" },
    description: { en: "Big-idea science fiction with an emotional core.", ar: "خيال علمي بأفكار كبيرة وقلب عاطفي." },
    type: "movie",
    seedTitle: "Interstellar",
    sort: "rating",
  },
];

export function collectionBySlug(slug: string): Collection | undefined {
  return COLLECTIONS.find((entry) => entry.slug === slug);
}
