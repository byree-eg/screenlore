"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabaseBrowser, supabaseConfigured } from "@/lib/supabase";

const COPY = {
  en: {
    title: "Set a new password",
    label: "New password",
    cta: "Save password",
    done: "Password updated. You are signed in.",
    waiting: "Checking your reset link…",
    invalid: "This reset link is not valid any more. Ask for a new one.",
    short: "Use at least 8 characters.",
  },
  ar: {
    title: "اختار كلمة سر جديدة",
    label: "كلمة السر الجديدة",
    cta: "احفظ كلمة السر",
    done: "كلمة السر اتغيّرت وانت مسجّل دخول.",
    waiting: "بنتأكد من لينك الاستعادة…",
    invalid: "لينك الاستعادة ده مش صالح. اطلب واحد جديد.",
    short: "استخدم 8 حروف على الأقل.",
  },
} as const;

export default function ResetPasswordPage() {
  const params = useParams<{ locale: "en" | "ar" }>();
  const locale = params?.locale === "ar" ? "ar" : "en";
  const t = COPY[locale];
  const router = useRouter();
  const [ready, setReady] = useState(() => !supabaseConfigured());
  const [signedIn, setSignedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = supabaseBrowser();
    if (!supabase) return;
    let cancelled = false;
    // supabase-js reads the recovery token from the URL fragment on first use.
    void supabase.auth.getUser().then((result: { data: { user: unknown } }) => {
      if (cancelled) return;
      setSignedIn(Boolean(result.data.user));
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) {
      setError(t.short);
      return;
    }
    const supabase = supabaseBrowser();
    if (!supabase) return;
    setError(null);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(error.message);
      return;
    }
    setMessage(t.done);
    router.push(`/${locale}/account`);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-cream">{t.title}</h1>
      {!supabaseConfigured() ? null : !ready ? (
        <p className="mt-4 text-sm text-mist">{t.waiting}</p>
      ) : !signedIn ? (
        <p className="mt-4 text-sm text-ember">{t.invalid}</p>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-4 rounded-2xl border border-line bg-panel p-6">
          <label className="block text-sm text-mist">
            {t.label}
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-ink px-3 py-2 text-cream outline-none focus:border-gold"
            />
          </label>
          {error ? <p className="text-sm text-ember">{error}</p> : null}
          {message ? <p className="text-sm text-gold">{message}</p> : null}
          <button type="submit" className="w-full rounded-xl bg-gold px-4 py-2.5 font-semibold text-ink">
            {t.cta}
          </button>
        </form>
      )}
    </div>
  );
}
