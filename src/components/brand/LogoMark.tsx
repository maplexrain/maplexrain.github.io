import { useId } from 'react'

/** 与 Unyra 界面 `src/components/Logo.tsx` 同源的丝带标志（静态版，用于顶导与页脚） */
const PATH =
  'M 324 292 C 338 300, 356 304, 378 304 C 424 304, 456 276, 456 236 L 456 188 A 30 30 0 0 1 396 188 L 396 148 A 30 30 0 0 0 336 148 L 336 230 C 336 248, 324 254, 315 236 L 261 132 C 250 112, 226 116, 226 142 L 226 222 A 39 39 0 0 1 148 222 L 148 134'

const mix = (pct: number, toward: '#fff' | '#000') =>
  `color-mix(in srgb, currentColor ${pct}%, ${toward})`

export function LogoMark({ size = 24 }: { size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const w = Math.round((size * 440) / 270)
  return (
    <svg viewBox="80 65 440 270" width={w} height={size} role="img" aria-label="Unyra" className="shrink-0 select-none">
      <defs>
        <linearGradient id={`rb-${uid}`} x1="120" y1="90" x2="460" y2="305" gradientUnits="userSpaceOnUse">
          <stop offset="0%" style={{ stopColor: mix(66, '#fff') }} />
          <stop offset="45%" style={{ stopColor: 'currentColor' }} />
          <stop offset="100%" style={{ stopColor: mix(74, '#000') }} />
        </linearGradient>
        <linearGradient id={`hd-${uid}`} x1="148" y1="86" x2="148" y2="144" gradientUnits="userSpaceOnUse">
          <stop offset="0%" style={{ stopColor: mix(58, '#fff') }} />
          <stop offset="100%" style={{ stopColor: mix(84, '#fff') }} />
        </linearGradient>
        <linearGradient id={`yc-${uid}`} x1="456" y1="114" x2="456" y2="195" gradientUnits="userSpaceOnUse">
          <stop offset="0%" style={{ stopColor: 'currentColor' }} />
          <stop offset="100%" style={{ stopColor: mix(80, '#000') }} />
        </linearGradient>
        <linearGradient id={`fs-${uid}`} x1="230" y1="122" x2="326" y2="248" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#000" stopOpacity={0.34} />
          <stop offset="50%" stopColor="#000" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#000" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d="M 456 188 L 456 122" fill="none" stroke={`url(#yc-${uid})`} strokeWidth={36} strokeLinecap="butt" />
      <path
        d={PATH}
        fill="none"
        stroke={`url(#rb-${uid})`}
        strokeWidth={36}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 244 123 C 251 122, 257 125, 261 132 L 315 236 C 321 248, 329 250, 334 242"
        fill="none"
        stroke={`url(#fs-${uid})`}
        strokeWidth={36}
        strokeLinecap="butt"
        strokeLinejoin="round"
      />
      <polygon points="148,88 115,144 181,144" fill={`url(#hd-${uid})`} />
    </svg>
  )
}
