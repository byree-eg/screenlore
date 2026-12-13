"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser, supabaseConfigured } from "@/lib/supabase";
import type { Locale } from "@/lib/i18n/config";

type Mode = "login" | "signup" | "forgot";

const COPY = {
  en: {
    login: { title: "Sign in", cta: "Sign in", alt: "New here? Create an account", altHref: "signup" },
    signup: { title: "Create your account", cta: "Create account", alt: "Already have an account? Sign in", altHref: "login" },
    forgot: { title: "Reset your password", cta: "Send reset link", alt: "Back to sign in", altHref: "login" },
    email: "Email",
    password: "Password",
    forgotLink: "Forgot your password?",
    checkEmail: "Check your email for the confirmation link.",
    resetSent: "If that address has an account, a reset link is on its way.",
    notConfigured: "Accounts are not switched on for this deployment yet.",
  },
  ar: {
    login: { title: "تسجيل الدخول", cta: "دخول", alt: "أول مرة هنا؟ اعمل حساب", altHref: "signup" },
    signup: { title: "اعمل حسابك", cta: "إنشاء الحساب", alt: "عندك حساب؟ سجّل دخول", altHref: "login" },
    forgot: { title: "استعادة كلمة السر", cta: "ابعت رابط الاستعادة", alt: "رجوع لتسجيل الدخول", altHref: "login" },
    email: "البريد الإلكتروني",
    password: "كلمة السر",
    forgotLink: "نسيت كلمة السر؟",
    checkEmail: "افتح إيميلك واضغط رابط التأكيد.",
    resetSent: "لو الإيميل ده عليه حساب، رابط الاستعادة في الطريق.",
    notConfigured: "الحسابات لسه مش مفعّلة على النسخة دي.",
  },
} as const;

export function AuthForm({ mode, locale }: { mode: Mode; locale: Locale }) {
  const t = COPY[locale];
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ready = supabaseConfigured();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const supabase = supabaseBrowser();
    if (!supabase) {
      setError(t.notConfigured);
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(`/${locale}/account`);
        router.refresh();
        return;
      }
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/${locale}/account` },
        });
        if (error) throw error;
        setMessage(t.checkEmail);
        return;
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/${locale}/reset-password`,
      });
      if (error) throw error;
      setMessage(t.resetSent);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-cream">{t[mode].title}</h1>
      <form onSubmit={submit} className="mt-8 space-y-4 rounded-2xl border border-line bg-panel p-6">
        <label className="block text-sm text-mist">
          {t.email}
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-ink px-3 py-2 text-cream outline-none focus:border-gold"
          />
        </label>
        {mode !== "forgot" ? (
          <label className="block text-sm text-mist">
            {t.password}
            <input
              type="password"
              required
              minLength={8}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-ink px-3 py-2 text-cream outline-none focus:border-gold"
            />
          </label>
        ) : null}
        {error ? <p className="text-sm text-ember">{error}</p> : null}
        {message ? <p className="text-sm text-gold">{message}</p> : null}
        <button
          type="submit"
          disabled={busy || !ready}
          className="w-full rounded-xl bg-gold px-4 py-2.5 font-semibold text-ink disabled:opacity-50"
        >
          {t[mode].cta}
        </button>
        <div className="flex items-center justify-between pt-1 text-xs text-mist">
          <Link href={`/${locale}/${t[mode].altHref}`} className="underline decoration-line underline-offset-4 hover:text-cream">
            {t[mode].alt}
          </Link>
          {mode === "login" ? (
            <Link href={`/${locale}/forgot-password`} className="hover:text-cream">
              {t.forgotLink}
            </Link>
          ) : null}
        </div>
      </form>
    </div>
  );
}
