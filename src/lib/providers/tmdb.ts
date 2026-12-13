import { tmdb, tmdbConfigured } from "@/lib/tmdb";
import type { MediaProvider } from "@/lib/providers/types";

export const tmdbProvider: MediaProvider = {
  ...tmdb,
  id: "tmdb",
  configured: tmdbConfigured,
};
