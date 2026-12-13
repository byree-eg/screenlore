import type { ReactNode } from "react";

/** Small line icons drawn as inline SVG so nothing depends on the device's
 *  emoji font. They inherit the current text colour. */
function Svg({ children, className = "h-4 w-4", filled = false }: { children: ReactNode; className?: string; filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const GENRE_PATHS: Record<string, ReactNode> = {
  action: <path d="M13 2 4 14h6l-1 8 9-12h-6z" />,
  adventure: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5 13 13l-4.5 2.5L11 11z" />
    </>
  ),
  animation: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />,
  comedy: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2M9 9.5h.01M15 9.5h.01" />
    </>
  ),
  crime: (
    <>
      <circle cx="8.5" cy="12" r="3.5" />
      <circle cx="15.5" cy="12" r="3.5" />
      <path d="M12 12h.01" />
    </>
  ),
  documentary: (
    <>
      <rect x="3" y="7" width="12" height="10" rx="2" />
      <path d="M15 11l6-3v8l-6-3z" />
    </>
  ),
  drama: (
    <>
      <path d="M4 5h16v7a8 8 0 0 1-16 0z" />
      <path d="M9 9h.01M15 9h.01M9.5 13.5c1.6 1.2 3.4 1.2 5 0" />
    </>
  ),
  family: (
    <>
      <circle cx="9" cy="8.5" r="2.6" />
      <circle cx="16.5" cy="10" r="2" />
      <path d="M4.5 19v-1.5A4.5 4.5 0 0 1 9 13a4.5 4.5 0 0 1 4.5 4.5V19M14.5 19v-1a3.5 3.5 0 0 1 3.5-3.5" />
    </>
  ),
  fantasy: (
    <>
      <path d="M4 20 17 7" />
      <path d="M14 4h6v6" />
      <path d="M6 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" />
    </>
  ),
  history: (
    <>
      <path d="M3 21h18M5 21V9m4.5 12V9M14.5 21V9M19 21V9M3 9h18L12 3z" />
    </>
  ),
  horror: (
    <>
      <path d="M6 20V11a6 6 0 0 1 12 0v9l-3-2-3 2-3-2z" />
      <path d="M10 10h.01M14 10h.01" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V6l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </>
  ),
  mystery: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.5-4.5" />
    </>
  ),
  romance: <path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20z" />,
  "science-fiction": (
    <>
      <path d="M12 3c2.8 3 4 6.6 4 9.5L12 16l-4-3.5C8 9.6 9.2 6 12 3z" />
      <path d="M8 12.5 5.5 16l3 .5M16 12.5l2.5 3.5-3 .5" />
      <path d="M10.5 19c.5.8 1 1.2 1.5 1.2s1-.4 1.5-1.2" />
    </>
  ),
  thriller: (
    <>
      <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  war: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8.2-8 9-4.5-.8-8-4-8-9V6z" />
      <path d="M9.5 12l1.8 1.8L15 10" />
    </>
  ),
  western: (
    <>
      <path d="M3 16c2.4-1.4 5.4-2 9-2s6.6.6 9 2" />
      <path d="M7.5 14l1.2-6h6.6l1.2 6" />
    </>
  ),
};

export function GenreIcon({ genre, className }: { genre: string; className?: string }) {
  return <Svg className={className}>{GENRE_PATHS[genre] ?? <circle cx="12" cy="12" r="7" />}</Svg>;
}

const MOOD_PATHS: Record<string, ReactNode> = {
  exciting: <path d="M13 2 4 14h6l-1 8 9-12h-6z" />,
  laugh: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2M9 9.5h.01M15 9.5h.01" />
    </>
  ),
  mysterious: <path d="M12 3c3 4 5 6.2 5 9a5 5 0 0 1-10 0c0-2 1-3.2 2-4.2 0 2 1 3 2 3 1-2 1-5 1-7.8z" />,
  mindblowing: <path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1 6 6" />,
  emotional: <path d="M12 3c3 4 6 6.5 6 10a6 6 0 0 1-12 0c0-3.5 3-6 6-10z" />,
  scifi: (
    <>
      <path d="M12 3c2.8 3 4 6.6 4 9.5L12 16l-4-3.5C8 9.6 9.2 6 12 3z" />
      <path d="M8 12.5 5.5 16l3 .5M16 12.5l2.5 3.5-3 .5" />
    </>
  ),
  short: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
};

export function MoodIcon({ slug, className }: { slug: string; className?: string }) {
  return <Svg className={className}>{MOOD_PATHS[slug] ?? <circle cx="12" cy="12" r="7" />}</Svg>;
}

export function IconStar({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <Svg className={className} filled>
      <path d="M12 3.4l2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.9-5.4 2.9 1-6L3.3 9.7l6-.9z" />
    </Svg>
  );
}

export function IconCheck({ className = "h-4 w-4" }: { className?: string }) {
  return <Svg className={className}><path d="M4.5 12.5 9.5 17.5 19.5 6.5" /></Svg>;
}

export function IconClose({ className = "h-4 w-4" }: { className?: string }) {
  return <Svg className={className}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
}

export function IconThumbUp({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M7 11v9H4.5A1.5 1.5 0 0 1 3 18.5v-6A1.5 1.5 0 0 1 4.5 11z" />
      <path d="M7 11l3.2-7.2A1.8 1.8 0 0 1 13.5 5v4.5h4.8a2 2 0 0 1 2 2.4l-1.1 6a2 2 0 0 1-2 1.6H10a3 3 0 0 1-3-3z" />
    </Svg>
  );
}

export function IconThumbDown({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M7 13V4h6a3 3 0 0 1 3 3v6" />
      <path d="M7 13l3.2 7.2A1.8 1.8 0 0 0 13.5 19v-4.5h4.8a2 2 0 0 0 2-2.4l-1.1-6a2 2 0 0 0-2-1.6" />
      <path d="M7 13H4.5A1.5 1.5 0 0 0 3 14.5v0" />
    </Svg>
  );
}

export function IconFilm({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <Svg className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7.5 4v16M16.5 4v16M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21" />
    </Svg>
  );
}
