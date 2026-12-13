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
    { href: `/${locale}/account`, label: dict.nav.account },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Link href={`/${locale}`} className="flex shrink-0 items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" width={32} height={32} className="h-8 w-8 rounded-xl" />
            <span className="text-base font-semibold tracking-tight">{dict.site.name}</span>
          </Link>

          <nav aria-label="Main" className="hidden flex-1 items-center gap-1 text-sm text-mist md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap rounded-full px-2.5 py-1.5 hover:bg-white/5 hover:text-cream"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ms-auto flex shrink-0 items-center gap-2">
            <div className="hidden sm:block">
              <SearchForm locale={locale} placeholder={dict.actions.searchPlaceholder} label={dict.actions.search} />
            </div>
            <Link href={`/${locale}/find`} className="btn-primary whitespace-nowrap !px-3 !py-2 text-xs sm:text-sm">
              {dict.nav.find}
            </Link>
            <LocaleSwitch locale={locale} label={dict.actions.language} />
          </div>
        </div>

        <nav aria-label="Main mobile" className="mt-2 flex gap-1 overflow-x-auto pb-1 text-sm text-mist md:hidden">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="whitespace-nowrap rounded-full px-2.5 py-1 hover:bg-white/5 hover:text-cream">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
