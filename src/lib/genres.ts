/** Canonical genre keys shared by every provider. */
export const GENRE_KEYS = [
  "action",
  "adventure",
  "animation",
  "comedy",
  "crime",
  "documentary",
  "drama",
  "family",
  "fantasy",
  "history",
  "horror",
  "music",
  "mystery",
  "romance",
  "science-fiction",
  "thriller",
  "war",
  "western",
] as const;

export type GenreKey = (typeof GENRE_KEYS)[number];

const ALIASES: Record<string, GenreKey> = {
  action: "action",
  adventure: "adventure",
  animation: "animation",
  comedy: "comedy",
  crime: "crime",
  documentary: "documentary",
  drama: "drama",
  family: "family",
  fantasy: "fantasy",
  history: "history",
  horror: "horror",
  music: "music",
  mystery: "mystery",
  romance: "romance",
  "science fiction": "science-fiction",
  "sci-fi": "science-fiction",
  "sci fi": "science-fiction",
  thriller: "thriller",
  war: "war",
  western: "western",
  "tv movie": "drama",
  "film-noir": "crime",
  "film noir": "crime",
};

export function toGenreKey(name: string): string {
  const normalized = name.trim().toLowerCase();
  return ALIASES[normalized] ?? normalized.replace(/\s+/g, "-");
}

export const GENRE_EMOJI: Record<string, string> = {
  action: "💥",
  adventure: "🧭",
  animation: "🎨",
  comedy: "😂",
  crime: "🕵️",
  documentary: "🎥",
  drama: "🎭",
  family: "👨‍👩‍👧",
  fantasy: "🐉",
  history: "🏛️",
  horror: "👻",
  music: "🎵",
  mystery: "🔍",
  romance: "💞",
  "science-fiction": "🚀",
  thriller: "🔪",
  war: "🎖️",
  western: "🤠",
};
