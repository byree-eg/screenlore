import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.legal.privacyTitle };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold">{dict.legal.privacyTitle}</h1>
      <p className="mt-4 text-sm leading-relaxed text-cream/85">{dict.legal.privacyBody}</p>
      <p className="mt-6 text-xs text-mist">{dict.footer.attribution}</p>
      <p className="mt-2 text-xs text-mist">{dict.footer.tvmaze}</p>
    </div>
  );
}
