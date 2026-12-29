import { useId, useLayoutEffect, useRef } from 'react'

/**
 * 归一登录页同款「丝带写字」Logo 动画（移植自 `src/components/user/login/LoginLogoAnimation.tsx`）：
 * 一条朱红丝带带着三角箭头从左下游进来，沿连续路径写出 UNY 连笔，停驻片刻后向上飞出顶端，循环往复。
 * 官网首屏时间线（减少空窗、让完整 Logo 尽量常驻）：进入 1.9s → 停驻 5.6s → 飞出 1.3s → 屏外换气 0.25s。
 */

const SVG_NS = 'http://www.w3.org/2000/svg'

const PATH_ENTRY = 'M -110 325 C 60 325, 210 228, 324 292'
const PATH_LOGO =
  'M 324 292 C 338 300, 356 304, 378 304 C 424 304, 456 276, 456 236 L 456 188 A 30 30 0 0 1 396 188 L 396 148 A 30 30 0 0 0 336 148 L 336 230 C 336 248, 324 254, 315 236 L 261 132 C 250 112, 226 116, 226 142 L 226 222 A 39 39 0 0 1 148 222 L 148 134'
const PATH_EXIT = 'M 148 134 L 148 -140'
const PATH_TO_Y_JUNCTION = `${PATH_ENTRY} C 338 300, 356 304, 378 304 C 424 304, 456 276, 456 236 L 456 188`

const stripMove = (d: string) => d.replace(/^M\s+[\d.-]+\s+[\d.-]+\s+/, '')
const FULL_SNAKE_PATH = `${PATH_ENTRY} ${stripMove(PATH_LOGO)} ${stripMove(PATH_EXIT)}`

const T_ENTER = 1900
const T_HOLD = 5600
const T_EXIT = 1300
const T_WAIT = 250
const T_TOTAL = T_ENTER + T_HOLD + T_EXIT + T_WAIT

const HEAD_POLYGON = '0,-46 -33,10 33,10'
const HEAD_REST = 'translate(148 134)'

const mix = (pct: number, toward: '#fff' | '#000') =>
  `color-mix(in srgb, currentColor ${pct}%, ${toward})`

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

export function RibbonLogo({ className = '' }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const svgRef = useRef<SVGSVGElement | null>(null)
  const mainRef = useRef<SVGPathElement | null>(null)
  const ycapRef = useRef<SVGPathElement | null>(null)
  const foldRef = useRef<SVGGElement | null>(null)
  const headRef = useRef<SVGGElement | null>(null)

  useLayoutEffect(() => {
    const svg = svgRef.current
    const main = mainRef.current
    const ycap = ycapRef.current
    const fold = foldRef.current
    const head = headRef.current
    if (!svg || !main || !ycap || !fold || !head) return
    if (typeof main.getTotalLength !== 'function' || typeof main.getPointAtLength !== 'function') return

    const reduce =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const measure = (d: string): number => {
      const probe = document.createElementNS(SVG_NS, 'path')
      probe.setAttribute('d', d)
      svg.appendChild(probe)
      try {
        return probe.getTotalLength()
      } finally {
        svg.removeChild(probe)
      }
    }

    let L_in = 0
    let L_logo = 0
    let L_total = 0
    let L_yJunction = 0
    let L_yCap = 66
    try {
      L_in = measure(PATH_ENTRY)
      L_logo = measure(PATH_LOGO)
      L_total = measure(FULL_SNAKE_PATH)
      L_yJunction = measure(PATH_TO_Y_JUNCTION)
      if (typeof ycap.getTotalLength === 'function') L_yCap = ycap.getTotalLength() || 66
      if (!(L_logo > 0) || !(L_total > L_logo)) throw new Error('invalid geometry')

      main.setAttribute('d', FULL_SNAKE_PATH)
      main.dataset.animated = 'true'
      main.style.strokeDasharray = `${L_logo.toFixed(2)} ${(L_total + 300).toFixed(2)}`
      ycap.style.strokeDasharray = `${L_yCap.toFixed(2)} ${(L_yCap + 20).toFixed(2)}`
      const sample = main.getPointAtLength(Math.min(L_total, L_in + 1))
      if (!sample || !Number.isFinite(sample.x) || !Number.isFinite(sample.y)) throw new Error('no sampling')
    } catch {
      main.setAttribute('d', PATH_LOGO)
      for (const prop of ['stroke-dasharray', 'stroke-dashoffset']) {
        main.style.removeProperty(prop)
        ycap.style.removeProperty(prop)
      }
      head.style.removeProperty('opacity')
      head.setAttribute('transform', HEAD_REST)
      fold.style.removeProperty('opacity')
      return
    }

    const renderFrame = (t: number) => {
      let headPos = 0
      let showFold = false
      if (t < T_ENTER) {
        const p = easeInOutCubic(t / T_ENTER)
        headPos = (L_in + L_logo) * p
        showFold = p > 0.9
      } else if (t < T_ENTER + T_HOLD) {
        headPos = L_in + L_logo
        showFold = true
      } else if (t < T_ENTER + T_HOLD + T_EXIT) {
        const p = easeInOutCubic((t - (T_ENTER + T_HOLD)) / T_EXIT)
        headPos = L_in + L_logo + (L_total + L_logo + 20 - (L_in + L_logo)) * p
        showFold = false
      } else {
        headPos = L_total + L_logo + 40
        showFold = false
      }

      main.style.strokeDashoffset = (L_logo - headPos).toFixed(2)

      if (headPos > 2 && headPos < L_total - 2) {
        const s = Math.max(0, Math.min(L_total, headPos))
        const pt = main.getPointAtLength(s)
        const prev = main.getPointAtLength(Math.max(0, s - 2))
        const next = main.getPointAtLength(Math.min(L_total, s + 2))
        const angle = (Math.atan2(next.y - prev.y, next.x - prev.x) * 180) / Math.PI + 90
        head.setAttribute('transform', `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(2)})`)
        head.style.opacity = '1'
      } else {
        head.style.opacity = '0'
      }

      const tailPos = headPos - L_logo
      const enterProgress = clamp01((headPos - L_yJunction) / 90)
      const exitProgress = clamp01((tailPos - (L_yJunction - 70)) / 90)
      const capRatio = clamp01(enterProgress - exitProgress)
      ycap.style.strokeDashoffset = (L_yCap * (1 - capRatio)).toFixed(2)

      fold.style.opacity = showFold ? '1' : '0'
    }

    let raf = 0
    let elapsed = 0
    let last: number | null = null
    const tick = (ts: number) => {
      if (last === null) last = ts
      const delta = Math.min(Math.max(0, ts - last), 100)
      last = ts
      elapsed = (elapsed + delta) % T_TOTAL
      renderFrame(elapsed)
      raf = requestAnimationFrame(tick)
    }

    renderFrame(0)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      delete main.dataset.animated
    }
  }, [])

  return (
    <svg
      ref={svgRef}
      viewBox="80 65 440 270"
      className={`ribbon-logo ${className}`}
      role="img"
      aria-label="Unyra logo"
      data-testid="hero-ribbon-logo"
    >
      <defs>
        <linearGradient id={`rl-rb-${uid}`} x1="120" y1="90" x2="460" y2="305" gradientUnits="userSpaceOnUse">
          <stop offset="0%" style={{ stopColor: mix(66, '#fff') }} />
          <stop offset="45%" style={{ stopColor: 'currentColor' }} />
          <stop offset="100%" style={{ stopColor: mix(74, '#000') }} />
        </linearGradient>
        <linearGradient id={`rl-hd-${uid}`} x1="0" y1="-48" x2="0" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" style={{ stopColor: mix(58, '#fff') }} />
          <stop offset="100%" style={{ stopColor: mix(84, '#fff') }} />
        </linearGradient>
        <linearGradient id={`rl-yc-${uid}`} x1="456" y1="114" x2="456" y2="195" gradientUnits="userSpaceOnUse">
          <stop offset="0%" style={{ stopColor: 'currentColor' }} />
          <stop offset="100%" style={{ stopColor: mix(80, '#000') }} />
        </linearGradient>
        <linearGradient id={`rl-fs-${uid}`} x1="230" y1="122" x2="326" y2="248" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#000" stopOpacity={0.34} />
          <stop offset="50%" stopColor="#000" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#000" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`rl-ag-${uid}`} x1="336" y1="115" x2="396" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.38} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </defs>

      <path
        className="ribbon-logo__ghost"
        d={PATH_LOGO}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeDasharray="4 6"
      />

      <path
        ref={ycapRef}
        d="M 456 188 L 456 122"
        fill="none"
        stroke={`url(#rl-yc-${uid})`}
        strokeWidth={36}
        strokeLinecap="butt"
      />

      <path
        ref={mainRef}
        className="ribbon-logo__ribbon"
        d={PATH_LOGO}
        fill="none"
        stroke={`url(#rl-rb-${uid})`}
        strokeWidth={36}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <g ref={foldRef} className="ribbon-logo__fold">
        <path
          d="M 244 123 C 251 122, 257 125, 261 132 L 315 236 C 321 248, 329 250, 334 242"
          fill="none"
          stroke={`url(#rl-fs-${uid})`}
          strokeWidth={36}
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
        <path
          d="M 336 148 A 30 30 0 0 1 396 148"
          fill="none"
          stroke={`url(#rl-ag-${uid})`}
          strokeWidth={7}
          strokeLinecap="round"
        />
      </g>

      <g ref={headRef} className="ribbon-logo__head" transform={HEAD_REST}>
        <polygon points={HEAD_POLYGON} fill={`url(#rl-hd-${uid})`} />
      </g>
    </svg>
  )
}
