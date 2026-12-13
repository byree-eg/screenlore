import type { TasteProfile } from "@/lib/types";

export interface Mood {
  slug: string;
  labelKey: "exciting" | "laugh" | "mysterious" | "mindblowing" | "emotional" | "scifi" | "short";
  emoji: string;
  genres: string[];
  keywords: string[];
  maxRuntime?: number;
}

export const MOODS: Mood[] = [
  { slug: "exciting", labelKey: "exciting", emoji: "⚡", genres: ["action", "thriller", "adventure"], keywords: ["chase", "heist"] },
  { slug: "laugh", labelKey: "laugh", emoji: "😂", genres: ["comedy"], keywords: ["feel-good", "satire"] },
  { slug: "mysterious", labelKey: "mysterious", emoji: "🕯️", genres: ["mystery", "thriller", "crime"], keywords: ["detective", "investigation"] },
  { slug: "mindblowing", labelKey: "mindblowing", emoji: "🌀", genres: ["science-fiction", "mystery", "thriller"], keywords: ["twist", "time", "mind-bending"] },
  { slug: "emotional", labelKey: "emotional", emoji: "💧", genres: ["drama", "romance"], keywords: ["family", "loss"] },
  { slug: "scifi", labelKey: "scifi", emoji: "🚀", genres: ["science-fiction", "fantasy"], keywords: ["space", "future"] },
  { slug: "short", labelKey: "short", emoji: "⏱️", genres: ["comedy", "thriller", "animation"], keywords: [], maxRuntime: 100 },
];

export function moodBySlug(slug: string): Mood | undefined {
  return MOODS.find((mood) => mood.slug === slug);
}

/** Turn a mood into a starting profile without touching the saved one. */
export function profileFromMood(base: TasteProfile | null, slug: string): TasteProfile {
  const mood = moodBySlug(slug);
  const profile: TasteProfile = base
    ? { ...base, moods: [...(base.moods ?? []), slug] }
    : { genres: [], type: "both", likedTitles: [], liked: [], moods: [slug] };
  if (!mood) return profile;
  const genres = new Set([...profile.genres, ...mood.genres]);
  return {
    ...profile,
    genres: [...genres],
    maxRuntime: mood.maxRuntime ?? profile.maxRuntime,
  };
}
