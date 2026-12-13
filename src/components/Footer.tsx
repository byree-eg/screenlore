import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="mt-20 border-t border-line/70 bg-ink-soft/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-mist sm:grid-cols-3 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" width={28} height={28} className="h-7 w-7 rounded-lg" />
            <p className="text-base font-semibold text-cream">{dict.site.name}</p>
          </div>
          <p className="mt-2 max-w-xs leading-relaxed">{dict.footer.madeFor}</p>
        </div>
        <div className="space-y-2">
          <Link href={`/${locale}/find`} className="block hover:text-cream">{dict.nav.find}</Link>
          <Link href={`/${locale}/discover`} className="block hover:text-cream">{dict.nav.discover}</Link>
          <Link href={`/${locale}/privacy`} className="block hover:text-cream">{dict.footer.legal}</Link>
        </div>
        <div className="space-y-2 text-xs leading-relaxed">
          <p>{dict.footer.attribution}</p>
          <p>{dict.footer.tvmaze}</p>
          <p>{dict.footer.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
