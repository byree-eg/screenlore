import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { activeProviderId, getProvider } from "@/lib/providers";
import { tvmazeProvider } from "@/lib/providers/tvmaze";
import { tmdbProvider } from "@/lib/providers/tmdb";

const original = process.env.DATA_PROVIDER;

describe("provider switch", () => {
  beforeEach(() => {
    delete process.env.DATA_PROVIDER;
  });
  afterEach(() => {
    if (original === undefined) delete process.env.DATA_PROVIDER;
    else process.env.DATA_PROVIDER = original;
  });

  it("defaults to tmdb when DATA_PROVIDER is unset", () => {
    expect(activeProviderId()).toBe("tmdb");
    expect(getProvider().id).toBe("tmdb");
  });

  it("follows DATA_PROVIDER", () => {
    process.env.DATA_PROVIDER = "tvmaze";
    expect(activeProviderId()).toBe("tvmaze");
    expect(getProvider().id).toBe("tvmaze");
  });

  it("falls back to tmdb for an unknown value instead of breaking", () => {
    process.env.DATA_PROVIDER = "something-else";
    expect(activeProviderId()).toBe("tmdb");
    expect(getProvider().id).toBe("tmdb");
  });

  it("keeps the same method surface on both providers", () => {
    const methods = ["trending", "popular", "topRated", "nowPlaying", "upcoming", "onTheAir", "detail", "search", "discover", "similar", "candidates"];
    for (const method of methods) {
      expect(typeof (tmdbProvider as unknown as Record<string, unknown>)[method]).toBe("function");
      expect(typeof (tvmazeProvider as unknown as Record<string, unknown>)[method]).toBe("function");
    }
  });

  it("refuses film-shaped calls on the TV-only provider instead of inventing data", async () => {
    await expect(tvmazeProvider.trending("movie")).rejects.toMatchObject({ status: 503 });
    await expect(tvmazeProvider.discover({ type: "movie" })).rejects.toMatchObject({ status: 503 });
    await expect(tvmazeProvider.nowPlaying()).rejects.toMatchObject({ status: 503 });
  });

  it("reports whether it is configured", () => {
    expect(typeof tmdbProvider.configured()).toBe("boolean");
    expect(tvmazeProvider.configured()).toBe(true);
  });
});
