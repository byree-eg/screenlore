"use client";

import { useEffect, useRef } from "react";
import { pushState } from "@/lib/account";
import { supabaseBrowser, supabaseConfigured } from "@/lib/supabase";

/** Keeps the signed-in user's taste profile and watchlist in step with the
 *  device: every local change is written to their account a moment later. */
export function AuthSync() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!supabaseConfigured()) return;
    const supabase = supabaseBrowser();
    if (!supabase) return;

    const schedule = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        void supabase.auth.getUser().then((result: { data: { user: unknown } }) => {
          if (result.data.user) void pushState();
        });
      }, 1500);
    };

    window.addEventListener("screenlore:state", schedule);
    window.addEventListener("storage", schedule);
    return () => {
      window.removeEventListener("screenlore:state", schedule);
      window.removeEventListener("storage", schedule);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return null;
}
