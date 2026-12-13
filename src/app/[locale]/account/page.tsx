"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { currentUser, pullState, pushState } from "@/lib/account";
import { supabaseBrowser, supabaseConfigured } from "@/lib/supabase";
import { hydrate, useLocalState } from "@/lib/client/storage";

const COPY = {
  en: {
    title: "Your account",
    signedInAs: "Signed in as",
    signOut: "Sign out",
    save: "Save my taste profile and watchlist",
    load: "Load them onto this device",
    saved: "Saved to your account.",
    loaded: "Loaded from your account.",
    nothing: "Nothing saved on your account yet.",
    watchlist: "on your watchlist",
    notSignedIn: "Sign in to keep your taste profile and watchlist on every device.",
    signin: "Sign in",
    signup: "Create an account",
    off: "Accounts are not switched on for this deployment yet.",
  },
  ar: {
    title: "حسابك",
    signedInAs: "مسجّل دخول باسم",
    signOut: "تسجيل الخروج",
    save: "احفظ ذوقك وقائمة المشاهدة",
    load: "نزّلهم على الجهاز ده",
    saved: "اتحفظوا على حسابك.",
    loaded: "اتنزّلوا من حسابك.",
    nothing: "مفيش حاجة متحفظة على حسابك لسه.",
    watchlist: "في قائمة المشاهدة",
    notSignedIn: "سجّل دخول عشان ذوقك وقائمة المشاهدة يفضلوا معاك على أي جهاز.",
    signin: "تسجيل الدخول",
    signup: "اعمل حساب",
    off: "الحسابات لسه مش مفعّلة على النسخة دي.",
  },
} as const;

export default function AccountPage() {
  const params = useParams<{ locale: "en" | "ar" }>();
  const locale = params?.locale === "ar" ? "ar" : "en";
  const t = COPY[locale];
  const { state } = useLocalState();
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    hydrate();
    currentUser().then((user) => {
      setEmail(user?.email ?? null);
      setReady(true);
    });
  }, []);

  if (!supabaseConfigured()) {
    return <div className="mx-auto max-w-md px-4 py-14 text-mist sm:px-6">{t.off}</div>;
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-cream">{t.title}</h1>
      {!ready ? null : email ? (
        <>
          <p className="mt-3 text-sm text-mist">
            {t.signedInAs} <span className="text-cream">{email}</span>
            {" · "}
            {state.watchlist.length} {t.watchlist}
          </p>
          <div className="mt-8 space-y-3 rounded-2xl border border-line bg-panel p-6">
            <button
              type="button"
              onClick={async () => {
                const result = await pushState();
                setNote(result.ok ? t.saved : (result.error ?? null));
              }}
              className="w-full rounded-xl bg-gold px-4 py-2.5 font-semibold text-ink"
            >
              {t.save}
            </button>
            <button
              type="button"
              onClick={async () => {
                const result = await pullState();
                setNote(result.ok ? (result.empty ? t.nothing : t.loaded) : (result.error ?? null));
              }}
              className="w-full rounded-xl border border-line px-4 py-2.5 font-semibold text-cream"
            >
              {t.load}
            </button>
            {note ? <p className="text-sm text-gold">{note}</p> : null}
            <button
              type="button"
              onClick={async () => {
                await supabaseBrowser()?.auth.signOut();
                window.location.reload();
              }}
              className="w-full pt-2 text-xs text-mist underline decoration-line underline-offset-4 hover:text-cream"
            >
              {t.signOut}
            </button>
          </div>
        </>
      ) : (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-mist">{t.notSignedIn}</p>
          <div className="flex gap-3">
            <Link href={`/${locale}/login`} className="rounded-xl bg-gold px-4 py-2 font-semibold text-ink">
              {t.signin}
            </Link>
            <Link href={`/${locale}/signup`} className="rounded-xl border border-line px-4 py-2 font-semibold text-cream">
              {t.signup}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
