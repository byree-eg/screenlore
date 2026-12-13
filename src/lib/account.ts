"use client";

import { supabaseBrowser } from "@/lib/supabase";
import { readState, writeState } from "@/lib/client/storage";
import type { LocalState } from "@/lib/client/storage";

export interface RemoteState {
  profile: LocalState["profile"];
  watchlist: string[];
  saved: LocalState["saved"];
  feedback: LocalState["feedback"];
  history: string[];
  syncedAt?: string;
}

/** The signed-in user's saved state lives in their Supabase user metadata, so a
 *  second device gets the same taste profile and watchlist. */
export async function pushState(): Promise<{ ok: boolean; error?: string }> {
  const supabase = supabaseBrowser();
  if (!supabase) return { ok: false, error: "accounts are not configured" };
  const state = readState();
  const payload: RemoteState = {
    profile: state.profile,
    watchlist: state.watchlist,
    saved: state.saved,
    feedback: state.feedback,
    history: state.history,
    syncedAt: new Date().toISOString(),
  };
  const { error } = await supabase.auth.updateUser({ data: { ririi: payload } });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function pullState(): Promise<{ ok: boolean; empty?: boolean; error?: string }> {
  const supabase = supabaseBrowser();
  if (!supabase) return { ok: false, error: "accounts are not configured" };
  const { data, error } = await supabase.auth.getUser();
  if (error) return { ok: false, error: error.message };
  const remote = data.user?.user_metadata?.ririi as RemoteState | undefined;
  if (!remote) return { ok: true, empty: true };
  writeState({
    profile: remote.profile ?? null,
    watchlist: remote.watchlist ?? [],
    saved: remote.saved ?? {},
    feedback: remote.feedback ?? {},
    history: remote.history ?? [],
  });
  return { ok: true };
}

export async function currentUser() {
  const supabase = supabaseBrowser();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}
