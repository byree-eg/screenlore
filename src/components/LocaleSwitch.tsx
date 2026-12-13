"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { otherLocale, type Locale } from "@/lib/i18n/config";

export function LocaleSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() || `/${locale}`;
  const target = otherLocale(locale);
  const rest = pathname.replace(new RegExp(`^/${locale}`), "");
  const href = `/${target}${rest || ""}`;

  return (
    <Link href={href} className="chip shrink-0 whitespace-nowrap hover:border-gold hover:text-cream" hrefLang={target} lang={target}>
      {label}
    </Link>
  );
}
