import { IconStar } from "@/components/icons";
import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { MediaItem } from "@/lib/types";

export function MediaCard({
  item,
  locale,
  compatibility,
}: {
  item: MediaItem;
  locale: Locale;
  compatibility?: number;
}) {
  const href = `/${locale}/${item.type === "movie" ? "movie" : "tv"}/${item.source === "tvmaze" ? item.id : item.sourceId}`;
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[14px] border border-line/80 bg-panel poster-shadow">
        {item.poster ? (
          <Image
            src={item.poster}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 180px"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid h-full place-items-center px-3 text-center text-xs text-mist">{item.title}</div>
        )}
        {typeof item.rating === "number" && item.rating > 0 ? (
          <span className="absolute end-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[11px] font-semibold text-gold">
            <IconStar /> {item.rating.toFixed(1)}
          </span>
        ) : null}
        {typeof compatibility === "number" ? (
          <span className="absolute bottom-2 start-2 rounded-full bg-violet/90 px-2 py-0.5 text-[11px] font-semibold text-white">
            {compatibility}%
          </span>
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
      </div>
      <p className="mt-2 line-clamp-1 text-sm font-medium text-cream">{item.title}</p>
      <p className="text-xs text-mist">
        {item.year ?? "—"}
        {item.type === "tv" ? " · TV" : ""}
      </p>
    </Link>
  );
}
