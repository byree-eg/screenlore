import { describe, expect, it } from "vitest";
import { certificationRank, maxPossibleScore, rankItems, scoreItem } from "../src/lib/recommend";
import type { MediaItem, TasteProfile } from "../src/lib/types";

function item(overrides: Partial<MediaItem> = {}): MediaItem {
  return {
    id: "tmdb-1",
    source: "tmdb",
    sourceId: "1",
    type: "movie",
    title: "Test Movie",
    originalTitle: "Test Movie",
    overview: "",
    year: 2020,
    genres: ["thriller"],
    keywords: [],
    rating: 7.8,
    ratingCount: 1200,
    popularity: 40,
    runtime: 110,
    poster: null,
    backdrop: null,
    people: [],
    ...overrides,
  };
}

const profile: TasteProfile = {
  genres: ["thriller", "mystery"],
  type: "movie",
  era: "new",
  likedTitles: [],
  liked: [],
};

describe("recommendation engine", () => {
  it("rewards a genre the user picked", () => {
    const hit = scoreItem(item({ genres: ["thriller"] }), profile, "en");
    const miss = scoreItem(item({ genres: ["romance"] }), profile, "en");
    expect(hit.score).toBeGreaterThan(miss.score);
    expect(hit.reasons.join(" ")).toMatch(/thriller/i);
  });

  it("excludes titles above the age limit", () => {
    const result = scoreItem(item({ ageRating: "R" }), { ...profile, ageLimit: 2 }, "en");
    expect(result.excluded).toBe("age");
  });

  it("excludes disliked titles", () => {
    const result = scoreItem(item(), { ...profile, feedback: { "tmdb-1": "dislike" } }, "en");
    expect(result.excluded).toBe("disliked");
  });

  it("ranks a matching title above an unrelated one and keeps compatibility in range", () => {
    const ranked = rankItems(
      [item({ id: "tmdb-1", genres: ["romance"], popularity: 5 }), item({ id: "tmdb-2", genres: ["thriller"] })],
      profile,
      { locale: "en", limit: 5 },
    );
    expect(ranked[0]?.item.id).toBe("tmdb-2");
    for (const entry of ranked) {
      expect(entry.compatibility).toBeGreaterThanOrEqual(1);
      expect(entry.compatibility).toBeLessThanOrEqual(99);
    }
  });

  it("reasons are localized", () => {
    const result = scoreItem(item(), profile, "ar");
    expect(result.reasons.join(" ")).toMatch(/إثارة|من الأنواع/);
  });

  it("certification ranks are ordered", () => {
    expect(certificationRank("G")).toBeLessThan(certificationRank("PG-13"));
    expect(certificationRank("TV-MA")).toBeGreaterThan(certificationRank("PG"));
    expect(certificationRank(undefined)).toBe(0);
  });

  it("max possible score grows with more preferences", () => {
    expect(maxPossibleScore({ ...profile, moods: ["laugh"] })).toBeGreaterThan(maxPossibleScore(profile));
  });
});
