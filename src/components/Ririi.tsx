export type RiriiVariant = "hero" | "interview" | "tonight" | "mood" | "watchlist" | "gems";

const GLOW: Record<RiriiVariant, string> = {
  hero: "#E9B949",
  interview: "#7B61FF",
  tonight: "#FF6B3D",
  mood: "#7B61FF",
  watchlist: "#3F6BD8",
  gems: "#E9B949",
};

/**
 * Ririi, the site mascot. Decorative only: same face and hair in every variant,
 * the clothes and the prop change per section. Inline SVG, no images, well under
 * 8KB per variant, aria-hidden so it never reaches assistive tech.
 */
export function Ririi({ variant, className = "" }: { variant: RiriiVariant; className?: string }) {
  return (
    <svg viewBox="0 0 220 300" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <linearGradient id={`hair-${variant}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#3A2620" />
          <stop offset="1" stopColor="#1E1310" />
        </linearGradient>
        <radialGradient id={`glow-${variant}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={GLOW[variant]} stopOpacity="0.34" />
          <stop offset="1" stopColor={GLOW[variant]} stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="110" cy="150" r="118" fill={`url(#glow-${variant})`} />

      {variant === "watchlist" ? (
        <path d="M38 300c-4-56 12-92 72-92s76 36 72 92z" fill="#2E3350" />
      ) : (
        <path d="M40 300c4-52 26-86 70-86s66 34 70 86z" fill={variant === "hero" ? "#6B4A3A" : variant === "gems" ? "#4A3A6B" : "#5C4638"} />
      )}
      {variant === "watchlist" ? (
        <g stroke="#5A6394" strokeWidth="2.5" opacity="0.7">
          <path d="M52 240h116M48 258h124M46 276h128" />
        </g>
      ) : null}
      {variant === "hero" ? (
        <g>
          <path d="M110 214l-16 20 16 12 16-12z" fill="#F5F2EA" opacity="0.9" />
          <path d="M96 300l4-64 10 8 10-8 4 64z" fill="#4E362B" />
          <path d="M138 250c15 4 27-4 33-23 4-12 6-24 6-34l19 4c0 13-2 26-6 37-8 24-26 35-47 33z" fill="#6B4A3A" />
          <ellipse cx="192" cy="200" rx="13" ry="14" fill="#F4D6BC" />
          <g stroke="#F4D6BC" strokeLinecap="round">
            <path d="M190 190c1-8 2-14 3-19" strokeWidth="7" />
            <path d="M198 192c3-7 6-12 9-16" strokeWidth="6.5" />
            <path d="M205 197c4-5 8-9 11-12" strokeWidth="6" />
          </g>
        </g>
      ) : null}

      {/* raised arm */}
      {variant === "gems" ? (
        <path d="M150 226c22-6 34-24 36-52 1-8 12-9 14-1 4 30-10 58-40 70z" fill="#4A3A6B" />
      ) : null}

      {/* head */}
      <ellipse cx="110" cy="92" rx="72" ry="82" fill={`url(#hair-${variant})`} />
      <g fill={`url(#hair-${variant})`}>
        <circle cx="46" cy="72" r="21" />
        <circle cx="40" cy="104" r="19" />
        <circle cx="48" cy="136" r="17" />
        <circle cx="174" cy="72" r="21" />
        <circle cx="180" cy="104" r="19" />
        <circle cx="172" cy="136" r="17" />
        <circle cx="64" cy="162" r="15" />
        <circle cx="156" cy="162" r="15" />
      </g>
      <ellipse cx="110" cy="102" rx="50" ry="55" fill="#F4D6BC" />
      <path d="M62 90c-3-34 20-54 48-54s51 20 48 54c-8-16-17-24-27-27-8 10-25 15-42 13-13-1-22-7-27-16z" fill={`url(#hair-${variant})`} />

      <path d="M84 92c5-5 13-5 19-2" stroke="#2A1A14" strokeWidth="4.4" strokeLinecap="round" fill="none" />
      <path d="M117 90c6-3 14-3 19 2" stroke="#2A1A14" strokeWidth="4.4" strokeLinecap="round" fill="none" />
      <ellipse cx="93" cy="106" rx="9" ry="10.5" fill="#2B1B16" />
      <ellipse cx="127" cy="106" rx="9" ry="10.5" fill="#2B1B16" />
      <circle cx="96" cy="102" r="3.1" fill="#fff" />
      <circle cx="130" cy="102" r="3.1" fill="#fff" />
      <path d="M108 116c0 4 2 6 5 6" stroke="#D9A98C" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M93 130c6 11 12 16 17 16s11-5 17-16c-11 5-23 5-34 0z" fill="#8C3A34" />
      <path d="M97 131c9 3 18 3 26 0-4 5-8 8-13 8s-9-3-13-8z" fill="#fff" />
      <ellipse cx="77" cy="124" rx="7" ry="4.4" fill="#E8A489" opacity="0.5" />
      <ellipse cx="143" cy="124" rx="7" ry="4.4" fill="#E8A489" opacity="0.5" />

      {/* variant props, in front of the body */}
      {variant === "interview" ? (
        <g>
          <rect x="80" y="196" width="60" height="76" rx="7" fill="#F5F2EA" stroke="#B9B2A2" strokeWidth="2" />
          <rect x="94" y="190" width="32" height="10" rx="4" fill="#9AA0B4" />
          <g stroke="#B9B2A2" strokeWidth="3" strokeLinecap="round">
            <path d="M90 216h40M90 228h40M90 240h28" />
          </g>
          <path d="M80 214c-8 6-10 20-4 28 4 6 10 4 10-2z" fill="#F4D6BC" />
        </g>
      ) : null}

      {variant === "tonight" ? (
        <g>
          <rect x="66" y="208" width="88" height="46" rx="6" fill="#F5B841" stroke="#B8862A" strokeWidth="2" />
          <g fill="#0B0C13" opacity="0.55">
            <circle cx="80" cy="231" r="2.6" />
            <circle cx="140" cy="231" r="2.6" />
          </g>
          <path d="M110 210v42" stroke="#B8862A" strokeWidth="2" strokeDasharray="4 5" />
          <rect x="88" y="222" width="30" height="4" rx="2" fill="#8A5A12" opacity="0.7" />
          <rect x="88" y="232" width="20" height="4" rx="2" fill="#8A5A12" opacity="0.5" />
          <path d="M66 224c-9 4-12 18-6 26 4 6 11 4 11-3z" fill="#F4D6BC" />
          <path d="M154 224c9 4 12 18 6 26-4 6-11 4-11-3z" fill="#F4D6BC" />
        </g>
      ) : null}

      {variant === "mood" ? (
        <g>
          <rect x="66" y="94" width="88" height="26" rx="6" fill="#1B1C28" stroke="#3A3D52" strokeWidth="2" />
          <circle cx="90" cy="107" r="12" fill="#7B61FF" opacity="0.85" />
          <circle cx="130" cy="107" r="12" fill="#E9B949" opacity="0.85" />
          <path d="M64 100l-6 6M156 100l6 6" stroke="#3A3D52" strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : null}

      {variant === "watchlist" ? (
        <g>
          <rect x="126" y="236" width="18" height="42" rx="6" fill="#22242F" stroke="#4A4E60" strokeWidth="2" />
          <circle cx="135" cy="248" r="3.4" fill="#E9B949" />
          <rect x="131" y="256" width="8" height="3" rx="1.5" fill="#6B7089" />
          <rect x="131" y="262" width="8" height="3" rx="1.5" fill="#6B7089" />
          <path d="M120 250c-8 4-10 16-5 23 3 5 9 3 9-3z" fill="#F4D6BC" />
        </g>
      ) : null}

      {variant === "gems" ? (
        <g>
          <circle cx="168" cy="150" r="26" fill="none" stroke="#E9B949" strokeWidth="7" />
          <circle cx="168" cy="150" r="20" fill="#9FE7FF" opacity="0.22" />
          <path d="M186 168l20 24" stroke="#B8862A" strokeWidth="9" strokeLinecap="round" />
        </g>
      ) : null}
    </svg>
  );
}
