import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { SearchForm } from "@/components/SearchForm";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/discover`, label: dict.nav.discover },
    { href: `/${locale}/tonight`, label: dict.nav.tonight },
    { href: `/${locale}/collections`, label: dict.nav.collections },
    { href: `/${locale}/compare`, label: dict.nav.compare },
    { href: `/${locale}/watchlist`, label: dict.nav.watchlist },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 sm:px-6">
        <Link href={`/${locale}`} className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-gold to-ember text-sm font-black text-ink">
            S
          </span>
          <span className="text-base font-semibold tracking-tight">{dict.site.name}</span>
        </Link>

        <nav aria-label="Main" className="order-3 flex w-full flex-wrap items-center gap-1 text-sm text-mist sm:order-none sm:w-auto sm:flex-1">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="whitespace-nowrap rounded-full px-3 py-1.5 hover:bg-white/5 hover:text-cream">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <SearchForm locale={locale} placeholder={dict.actions.searchPlaceholder} label={dict.actions.search} />
          <Link href={`/${locale}/find`} className="btn-primary !px-4 !py-2 text-sm">
            {dict.nav.find}
          </Link>
          <LocaleSwitch locale={locale} label={dict.actions.language} />
        </div>
      </div>
    </header>
  );
}
