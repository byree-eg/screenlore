import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { QuizWizard } from "@/components/QuizWizard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.quiz.title, description: dict.quiz.subtitle };
}

export default async function FindPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{dict.quiz.kicker}</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{dict.quiz.title}</h1>
      <p className="mt-2 text-sm text-mist">{dict.quiz.subtitle}</p>
      <div className="mt-8">
        <QuizWizard locale={locale} dict={dict} />
      </div>
    </div>
  );
}
