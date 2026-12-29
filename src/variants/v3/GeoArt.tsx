import { useId } from 'react'

/** 包豪斯几何「学习星球」插画：只用圆、圆角矩形与柔和弧线（遵循 Duolingo 形状语言原则） */
export function GeoPlanetIllustration() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg viewBox="0 0 520 480" className="h-auto w-full" role="img" aria-label="Unyra playful geometry illustration">
      <defs>
        <linearGradient id={`gp-sky-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe4d6" />
          <stop offset="100%" stopColor="#ffd2bc" />
        </linearGradient>
      </defs>

      {/* Back half of the orbiting ribbon (behind planet disc) */}
      <g transform="rotate(-16 268 276)">
        <path d="M 32 276 A 236 60 0 0 1 504 276" fill="none" stroke="#e8442e" strokeWidth="12" strokeLinecap="round" />
      </g>

      {/* Backing soft blob */}
      <circle cx="268" cy="250" r="182" fill={`url(#gp-sky-${uid})`} />
      <ellipse
        cx="268"
        cy="252"
        rx="226"
        ry="92"
        fill="none"
        stroke="#d99e00"
        strokeWidth="2.5"
        strokeDasharray="8 12"
        transform="rotate(-18 268 252)"
        opacity="0.45"
      />

      {/* Floating rounded app chips (Duolingo-style floating UI chips) */}
      <g>
        <rect x="42" y="78" width="108" height="64" rx="22" fill="#1cb0f6" />
        <rect x="42" y="130" width="108" height="14" rx="7" fill="#1391cf" opacity="0.55" />
        <text x="96" y="121" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900" fontFamily="Nunito, sans-serif">
          A+
        </text>
      </g>

      <g>
        <rect x="382" y="66" width="88" height="88" rx="28" fill="#ffc800" />
        <circle cx="426" cy="110" r="22" fill="#fff3c4" />
        <circle cx="426" cy="110" r="11" fill="#e8442e" />
      </g>

      {/* Orbiting mini planet */}
      <circle cx="104" cy="336" r="34" fill="#58cc02" />
      <ellipse cx="104" cy="336" rx="52" ry="12" fill="none" stroke="#ffc800" strokeWidth="6" transform="rotate(-20 104 336)" />

      {/* Open geometric book */}
      <g>
        {/* Book bottom cover */}
        <path d="M 126 306 Q 196 286 264 314 Q 332 286 402 306 L 402 334 Q 332 316 264 344 Q 196 316 126 334 Z" fill="#b92d1b" />
        {/* Left page */}
        <path d="M 138 210 Q 204 198 264 226 L 264 332 Q 204 304 138 316 Z" fill="#ffffff" />
        {/* Right page */}
        <path d="M 264 226 Q 324 198 390 210 L 390 316 Q 324 304 264 332 Z" fill="#fff7f2" />
        {/* Spine ribbon */}
        <path d="M 256 222 L 272 222 L 272 356 L 264 344 L 256 356 Z" fill="#e8442e" />

        {/* Text lines (rounded bars) */}
        <rect x="160" y="236" width="66" height="10" rx="5" fill="#ffd8cd" />
        <rect x="160" y="256" width="78" height="10" rx="5" fill="#f1ebe5" />
        <rect x="160" y="276" width="54" height="10" rx="5" fill="#f1ebe5" />

        <rect x="290" y="236" width="68" height="10" rx="5" fill="#ffd8cd" />
        <rect x="290" y="256" width="78" height="10" rx="5" fill="#f1ebe5" />
        <rect x="290" y="276" width="50" height="10" rx="5" fill="#1cb0f6" opacity="0.45" />
      </g>

      {/* Rising stars / bubbles from the book */}
      <circle cx="236" cy="160" r="14" fill="#58cc02" />
      <rect x="292" y="132" width="26" height="26" rx="8" fill="#1cb0f6" transform="rotate(18 305 145)" />
      <path
        d="M 250 92 L 257 108 L 274 110 L 261 121 L 265 138 L 250 129 L 235 138 L 239 121 L 226 110 L 243 108 Z"
        fill="#ffc800"
      />

      {/* Front half of the orbiting ribbon (in front, under the book) */}
      <g transform="rotate(-16 268 276)">
        <path d="M 504 276 A 236 60 0 0 1 32 276" fill="none" stroke="#e8442e" strokeWidth="12" strokeLinecap="round" />
        <circle cx="32" cy="276" r="9" fill="#e8442e" />
      </g>
    </svg>
  )
}

/** 几何小乌龟头像：圆角矩形、圆与拱形拼接 */
export function GeoTurtleBadge({ color, dark, size = 96 }: { color: string; dark: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className="shrink-0">
      {/* Soft backdrop disc */}
      <circle cx="60" cy="60" r="56" fill={color} opacity="0.14" />
      {/* Back shell rim */}
      <path d="M 22 74 A 34 34 0 0 1 90 74 Z" fill={dark} />
      {/* Shell */}
      <path d="M 24 71 A 31 31 0 0 1 86 71 Z" fill={color} />
      {/* Shell geometric pattern (rounded hexagon vibe) */}
      <path d="M 45 46 L 65 46 L 74 62 L 64 71 L 45 71 L 37 62 Z" fill="#ffffff" opacity="0.22" />
      {/* Head */}
      <rect x="80" y="42" width="30" height="30" rx="14" fill={color} />
      {/* Eye */}
      <circle cx="97" cy="53" r="4.5" fill="#2b2927" />
      <circle cx="98.5" cy="51.5" r="1.5" fill="#ffffff" />
      {/* Smile */}
      <path d="M 96 63 Q 101 66 105 62" fill="none" stroke="#2b2927" strokeWidth="2.4" strokeLinecap="round" />
      {/* Feet */}
      <rect x="30" y="70" width="18" height="14" rx="7" fill={dark} />
      <rect x="68" y="70" width="18" height="14" rx="7" fill={dark} />
      {/* Belly line */}
      <rect x="22" y="72" width="72" height="6" rx="3" fill={dark} />
    </svg>
  )
}
