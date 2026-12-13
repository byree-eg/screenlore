import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { TonightClient } from "@/components/TonightClient";
import { Ririi } from "@/components/Ririi";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.tonight.title, description: dict.tonight.subtitle };
}

export default async function TonightPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div aria-hidden className="pointer-events-none absolute end-2 top-2 hidden h-48 select-none lg:block">
        <Ririi variant="tonight" className="h-full w-auto" />
      </div>
      <h1 className="text-3xl font-semibold sm:text-4xl">{dict.tonight.title}</h1>
      <p className="mt-2 text-sm text-mist">{dict.tonight.subtitle}</p>
      <div className="mt-8">
        <TonightClient
          locale={locale}
          emptyTitle={dict.tonight.emptyTitle}
          emptyBody={dict.tonight.emptyBody}
          cta={dict.home.startInterview}
          compatibilityLabel={dict.labels.compatibility}
          refreshLabel={dict.actions.shuffle}
          providerMissing={dict.errors.providerTitle}
        />
      </div>
    </div>
  );
}
