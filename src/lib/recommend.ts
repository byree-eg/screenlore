import { genreLabel } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { moodBySlug } from "@/lib/moods";
import type { MediaItem, ScoredItem, TasteProfile } from "@/lib/types";

const CERT_RANK: Record<string, number> = {
  G: 1,
  "TV-Y": 1,
  "TV-Y7": 1,
  "TV-G": 1,
  PG: 2,
  "TV-PG": 2,
  "PG-13": 3,
  "TV-14": 3,
  R: 4,
  "TV-MA": 4,
  "NC-17": 5,
};

const PACE_FAST = new Set(["action", "thriller", "crime", "adventure"]);
const PACE_SLOW = new Set(["drama", "mystery", "romance"]);

const REASONS = {
  en: {
    genre: (genre: string) => `${genre} is one of the genres you picked`,
    typeMovie: "You asked for movies",
    typeShow: "You asked for shows",
    eraNew: "Recent release, matching the era you chose",
    eraClassic: "Older classic, matching the era you chose",
    sharesGenre: (genre: string, title: string) => `Shares ${genre} with ${title}`,
    sharesPerson: (name: string, title: string) => `Same cast or crew as ${title} (${name})`,
    rating: (rating: number, votes: number) => `Rated ${rating.toFixed(1)}/10 by ${votes.toLocaleString("en-US")} viewers`,
    ratingOnly: (rating: number) => `Rated ${rating.toFixed(1)}/10`,
    hidden: "Well rated but little known, which is what you asked for",
    popular: "Widely watched, matching your preference for well-known titles",
    runtimeFits: "Fits the time you have tonight",
    runtimeLong: "Longer than the time you set",
    language: "In a language you said you are comfortable with",
    paceFast: "Fast-moving, like the pace you picked",
    paceSlow: "Slow-burn storytelling, like the pace you picked",
    twist: "Built around a reveal",
    mystery: "Has a mystery to solve",
    mood: (mood: string) => `Matches tonight's mood: ${mood}`,
    liked: "You already marked this as something you like",
  },
  ar: {
    genre: (genre: string) => genre + " من الأنواع اللي اخترتها",
    typeMovie: "انت طلبت أفلام",
    typeShow: "انت طلبت مسلسلات",
    eraNew: "إصدار حديث، زي الحقبة اللي اخترتها",
    eraClassic: "كلاسيكي قديم، زي الحقبة اللي اخترتها",
    sharesGenre: (genre: string, title: string) => "بيشترك في " + genre + " مع " + title,
    sharesPerson: (name: string, title: string) => "نفس الأبطال أو فريق العمل في " + title + " (" + name + ")",
    rating: (rating: number, votes: number) => "تقييمه " + rating.toFixed(1) + "/١٠ من " + votes.toLocaleString("ar-EG") + " مشاهد",
    ratingOnly: (rating: number) => "تقييمه " + rating.toFixed(1) + "/١٠",
    hidden: "تقييمه عالي ومش معروف، وده اللي طلبته",
    popular: "مشاهَد على نطاق واسع، زي ما بتحب الأعمال المشهورة",
    runtimeFits: "مناسب للوقت المتاح عندك النهاردة",
    runtimeLong: "أطول من الوقت اللي حددته",
    language: "بلغة قلت إنك مرتاح بيها",
    paceFast: "إيقاعه سريع، زي اللي اخترته",
    paceSlow: "حكاية هادية، زي اللي اخترته",
    twist: "مبني على مفاجأة",
    mystery: "فيه لغز يتحل",
    mood: (mood: string) => "مناسب لمزاج الليلة: " + mood,
    liked: "انت أصلاً علّمته كحاجة بتحبها",
  },
} as const;

function reasonsFor(locale: Locale) {
  return REASONS[locale] ?? REASONS.en;
}

export function certificationRank(cert?: string): number {
  if (!cert) return 0;
  return CERT_RANK[cert.toUpperCase()] ?? 0;
}

interface ScoreResult {
  score: number;
  reasons: string[];
  excluded?: "age" | "disliked" | "seen";
}

export function scoreItem(item: MediaItem, profile: TasteProfile, locale: Locale): ScoreResult {
  const copy = reasonsFor(locale);
  const reasons: string[] = [];
  let score = 0;

  const feedback = profile.feedback?.[item.id];
  if (feedback === "dislike") return { score: 0, reasons: [], excluded: "disliked" };
  if (feedback === "seen") return { score: 0, reasons: [], excluded: "seen" };

  const ageLimit = profile.ageLimit ?? 0;
  if (ageLimit && certificationRank(item.ageRating) > ageLimit) {
    return { score: 0, reasons: [], excluded: "age" };
  }
  if (profile.maxRuntime && item.runtime && item.runtime > profile.maxRuntime + 15) {
    score -= 2.5;
    reasons.push(copy.runtimeLong);
  }

  const genreWeights = new Map<string, number>();
  profile.genres.forEach((genre, index) => genreWeights.set(genre, index < 3 ? 3 : 2));
  for (const genre of item.genres) {
    const weight = genreWeights.get(genre);
    if (weight) {
      score += weight;
      reasons.push(copy.genre(genreLabel(locale, genre)));
    }
  }

  if (profile.type !== "both") {
    if (item.type === profile.type) {
      score += 2;
      reasons.push(item.type === "movie" ? copy.typeMovie : copy.typeShow);
    } else {
      score -= 1;
    }
  }

  if (profile.era === "new" && item.year && item.year >= 2018) {
    score += 1.5;
    reasons.push(copy.eraNew);
  } else if (profile.era === "classic" && item.year && item.year <= 2005) {
    score += 1.5;
    reasons.push(copy.eraClassic);
  }

  let similarity = 0;
  const personIndex = new Map<string, string>();
  for (const person of item.people) personIndex.set(person.name, person.role);
  for (const liked of profile.liked ?? []) {
    const sharedGenre = item.genres.find((genre) => liked.genres.includes(genre));
    if (sharedGenre && similarity < 3) {
      similarity += 1.2;
      reasons.push(copy.sharesGenre(genreLabel(locale, sharedGenre), liked.title));
    }
    const sharedPerson = liked.people.find((person) => personIndex.has(person.name));
    if (sharedPerson && similarity < 4.5) {
      similarity += 2;
      reasons.push(copy.sharesPerson(sharedPerson.name, liked.title));
    }
  }
  score += Math.min(similarity, 4.5);

  if (typeof item.rating === "number") {
    score += Math.max(0, Math.min(2, ((item.rating - 5) / 5) * 2));
    if (item.rating >= 7) {
      reasons.push(item.ratingCount ? copy.rating(item.rating, item.ratingCount) : copy.ratingOnly(item.rating));
    }
  }

  const popularity = item.popularity ?? 0;
  score += Math.min(1, Math.log10(popularity + 1) / 2);
  if (profile.discovery === "hidden" && popularity < 45 && (item.rating ?? 0) >= 7) {
    score += 2;
    reasons.push(copy.hidden);
  }
  if (profile.discovery === "popular" && popularity > 90) {
    score += 1;
    reasons.push(copy.popular);
  }

  if (profile.languages?.length && item.language && profile.languages.includes(item.language)) {
    score += 1;
    reasons.push(copy.language);
  }

  if (profile.maxRuntime && item.runtime && item.runtime <= profile.maxRuntime) {
    score += 1;
    reasons.push(copy.runtimeFits);
  }

  if (profile.pace === "fast" && (item.genres.some((genre) => PACE_FAST.has(genre)) || (item.runtime ?? 999) <= 110)) {
    score += 0.8;
    reasons.push(copy.paceFast);
  }
  if (profile.pace === "slow" && (item.genres.some((genre) => PACE_SLOW.has(genre)) || (item.runtime ?? 0) > 120)) {
    score += 0.8;
    reasons.push(copy.paceSlow);
  }

  const keywordHit = item.keywords.some((keyword) => keyword.includes("twist"));
  if (profile.twist && (keywordHit || item.genres.includes("mystery") || item.genres.includes("thriller"))) {
    score += 0.6;
    reasons.push(copy.twist);
  }
  if (profile.mystery && (item.genres.includes("mystery") || item.genres.includes("crime"))) {
    score += 0.8;
    reasons.push(copy.mystery);
  }

  for (const slug of profile.moods ?? []) {
    const mood = moodBySlug(slug);
    if (!mood) continue;
    const genreHit = item.genres.some((genre) => mood.genres.includes(genre));
    const keywordHitMood = item.keywords.some((keyword) => mood.keywords.includes(keyword));
    if (genreHit || keywordHitMood) {
      score += 1.2;
      reasons.push(copy.mood(slug));
    }
  }

  if (feedback === "like") {
    score += 2;
    reasons.push(copy.liked);
  }

  return { score: Math.max(0, score), reasons: [...new Set(reasons)] };
}

export function maxPossibleScore(profile: TasteProfile): number {
  const genrePoints = Math.min(3, profile.genres.length) * 3 + Math.max(0, profile.genres.length - 3) * 2;
  return (
    genrePoints +
    2 +
    1.5 +
    4.5 +
    2 +
    1 +
    1 +
    1 +
    0.8 +
    0.6 +
    0.8 +
    1.2 * (profile.moods?.length ?? 0) +
    2
  );
}

export interface RankOptions {
  locale: Locale;
  limit?: number;
  mode?: "balanced" | "hidden" | "fresh" | "similar" | "unexpected";
  excludeIds?: string[];
}

export function rankItems(items: MediaItem[], profile: TasteProfile, options: RankOptions): ScoredItem[] {
  const { locale, limit = 12, mode = "balanced", excludeIds = [] } = options;
  const excluded = new Set(excludeIds);
  const max = maxPossibleScore(profile) || 1;
  const seen = new Set<string>();
  const scored: ScoredItem[] = [];

  for (const item of items) {
    if (excluded.has(item.id) || seen.has(item.id)) continue;
    seen.add(item.id);
    const result = scoreItem(item, profile, locale);
    if (result.excluded) continue;
    if (mode === "hidden" && (item.popularity ?? 0) > 60) continue;
    if (mode === "fresh" && (!item.year || item.year < new Date().getFullYear() - 1)) continue;
    if (mode === "similar" && !item.genres.some((genre) => profile.genres.includes(genre))) continue;
    if (result.score <= 0) continue;
    scored.push({
      item,
      score: result.score,
      compatibility: Math.max(1, Math.min(99, Math.round((result.score / max) * 100))),
      reasons: result.reasons.slice(0, 4),
    });
  }

  scored.sort((a, b) => b.score - a.score);

  if (mode === "unexpected") {
    const mid = scored.filter((entry) => entry.compatibility >= 25 && entry.compatibility <= 65);
    const pool = mid.length >= limit ? mid : scored;
    return pool.sort((a, b) => (b.item.rating ?? 0) - (a.item.rating ?? 0)).slice(0, limit);
  }

  return diversify(scored, limit);
}

/** Keep the list varied: no more than three near-identical genre sets in a row. */
function diversify(entries: ScoredItem[], limit: number): ScoredItem[] {
  const chosen: ScoredItem[] = [];
  const genreCount = new Map<string, number>();
  for (const entry of entries) {
    if (chosen.length >= limit) break;
    const primary = entry.item.genres[0] ?? "unknown";
    const used = genreCount.get(primary) ?? 0;
    if (used >= 3) continue;
    genreCount.set(primary, used + 1);
    chosen.push(entry);
  }
  return chosen;
}

export function averageCompatibility(entries: ScoredItem[]): number {
  if (!entries.length) return 0;
  return Math.round(entries.reduce((total, entry) => total + entry.compatibility, 0) / entries.length);
}
