import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { BookOpen, Lightbulb, Presentation, SquarePen } from 'lucide-react'
import Bullseye from './Bullseye'
import { useTheme } from '../../theme/ThemeProvider'

/**
 * 与 Unyra 登录页同款的「活的知识星图」舞台（移植自 `LoginConstellation.tsx`）：
 * 5 个圆润胶囊在舞台中轻轻漂浮，底下 canvas 实时读取它们的中心位置画出柔和曲线；
 * 光点沿连线流动、小卫星环绕；鼠标移入化作彗星与附近胶囊连线，点击泛起墨色涟漪。
 */

interface StageChip {
  key: string
  cls: string
  pos: CSSProperties
  icon: ReactNode
}

const CHIPS: StageChip[] = [
  { key: 'goal', cls: 'goal', pos: { left: '2%', top: '20%' }, icon: <Bullseye size={15} /> },
  { key: 'concept', cls: 'concept', pos: { right: '3%', top: '3%' }, icon: <Lightbulb size={15} /> },
  { key: 'notes', cls: 'notes', pos: { left: '13%', top: '63%' }, icon: <BookOpen size={15} /> },
  { key: 'practice', cls: 'practice', pos: { right: '7%', top: '52%' }, icon: <SquarePen size={15} /> },
  { key: 'classroom', cls: 'classroom', pos: { left: '53%', top: '83%', ['--tx' as string]: '-50%' }, icon: <Presentation size={15} /> },
]

const EDGES: Array<{ a: number; b: number; bend: number }> = [
  { a: 0, b: 1, bend: 0.16 },
  { a: 0, b: 2, bend: -0.14 },
  { a: 1, b: 3, bend: -0.12 },
  { a: 2, b: 3, bend: 0.18 },
  { a: 1, b: 4, bend: 0.12 },
  { a: 3, b: 4, bend: -0.1 },
  { a: 0, b: 4, bend: 0.08 },
]

type Rgb = [number, number, number]
interface Pt {
  x: number
  y: number
}
interface EdgePulse {
  edge: number
  t0: number
  dur: number
}
interface Ripple {
  x: number
  y: number
  t0: number
  dur: number
  maxR: number
}

const TAU = Math.PI * 2

function parseColor(raw: string, fallback: Rgb): Rgb {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(raw.trim())
  if (!m) return fallback
  const hex = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1]
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)]
}

const rgba = (c: Rgb, a: number) =>
  `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`

function controlPoint(a: Pt, b: Pt, bend: number): Pt {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  return { x: mx - dy * bend, y: my + dx * bend }
}

function quadAt(a: Pt, ctrl: Pt, b: Pt, u: number): Pt {
  const v = 1 - u
  return {
    x: v * v * a.x + 2 * v * u * ctrl.x + u * u * b.x,
    y: v * v * a.y + 2 * v * u * ctrl.y + u * u * b.y,
  }
}

const SATELLITES = Array.from({ length: 14 }, (_, i) => ({
  chip: i % CHIPS.length,
  orbit: 26 + ((i * 37) % 30),
  speed: (i % 2 ? 1 : -1) * (0.00028 + (i % 5) * 0.00005),
  phase: (i * 1.7) % TAU,
  size: 1.2 + (i % 3) * 0.5,
}))

export function Constellation({ labels }: { labels: [string, string, string, string, string] }) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const chipRefs = useRef<Array<HTMLSpanElement | null>>([])
  const { theme } = useTheme()

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return
    let ctx: CanvasRenderingContext2D | null = null
    try {
      ctx = canvas.getContext('2d')
    } catch {
      ctx = null
    }
    if (!ctx) return

    const css = getComputedStyle(document.documentElement)
    const readVar = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
    const seal = parseColor(readVar('--accent', '#a8432f'), [168, 67, 47])
    const line = parseColor(readVar('--faint', '#a89e90'), [168, 158, 144])
    const reduce =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let raf = 0
    const edgePulses: EdgePulse[] = []
    const ripples: Ripple[] = []
    let lastEdgePulse = 0
    const pointer = { x: 0, y: 0, active: false }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = stage.clientWidth
      height = stage.clientHeight
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const readCenters = (): Pt[] => {
      const base = stage.getBoundingClientRect()
      return chipRefs.current.map((el) => {
        if (!el) return { x: 0, y: 0 }
        const r = el.getBoundingClientRect()
        return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 }
      })
    }

    const localPoint = (e: PointerEvent): Pt => {
      const base = stage.getBoundingClientRect()
      return { x: e.clientX - base.left, y: e.clientY - base.top }
    }

    const onMove = (e: PointerEvent) => {
      const p = localPoint(e)
      pointer.x = p.x
      pointer.y = p.y
      pointer.active = true
    }
    const onLeave = () => {
      pointer.active = false
    }
    const onDown = (e: PointerEvent) => {
      const p = localPoint(e)
      ripples.push({ x: p.x, y: p.y, t0: performance.now(), dur: 900, maxR: 130 })
    }

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height)
      if (width < 8 || height < 8) return
      const centers = readCenters()

      if (!reduce && now - lastEdgePulse > 1150 && edgePulses.length < 3) {
        lastEdgePulse = now
        edgePulses.push({ edge: Math.floor(Math.random() * EDGES.length), t0: now, dur: 1500 })
      }

      for (let i = 0; i < EDGES.length; i++) {
        const e = EDGES[i]
        const a = centers[e.a]
        const b = centers[e.b]
        const ctrl = controlPoint(a, b, e.bend)
        let glow = 0
        if (pointer.active) {
          glow = Math.max(0, 1 - Math.hypot(pointer.x - ctrl.x, pointer.y - ctrl.y) / 190)
        }
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y)
        ctx.strokeStyle = rgba(line, 0.32 + glow * 0.35)
        ctx.lineWidth = 1.2 + glow * 0.7
        ctx.stroke()
        if (glow > 0.02) {
          ctx.strokeStyle = rgba(seal, 0.2 * glow)
          ctx.lineWidth = 2.8
          ctx.stroke()
        }
      }

      for (let i = edgePulses.length - 1; i >= 0; i--) {
        const p = edgePulses[i]
        const t = (now - p.t0) / p.dur
        if (t >= 1) {
          edgePulses.splice(i, 1)
          continue
        }
        if (t < 0) continue
        const e = EDGES[p.edge]
        const a = centers[e.a]
        const b = centers[e.b]
        const ctrl = controlPoint(a, b, e.bend)
        const pt = quadAt(a, ctrl, b, t)
        const fade = Math.sin(Math.PI * t)
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, 8, 0, TAU)
        ctx.fillStyle = rgba(seal, 0.14 * fade)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, 2.6, 0, TAU)
        ctx.fillStyle = rgba(seal, 0.85 * fade)
        ctx.fill()
      }

      for (const s of SATELLITES) {
        const c = centers[s.chip]
        if (!c || (c.x === 0 && c.y === 0)) continue
        const ang = now * s.speed + s.phase
        const sx = c.x + Math.cos(ang) * s.orbit * 1.55
        const sy = c.y + Math.sin(ang) * s.orbit * 0.78
        ctx.beginPath()
        ctx.moveTo(c.x, c.y)
        ctx.lineTo(sx, sy)
        ctx.strokeStyle = rgba(seal, 0.06)
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(sx, sy, s.size, 0, TAU)
        ctx.fillStyle = rgba(seal, 0.36)
        ctx.fill()
      }

      if (pointer.active) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 90)
        halo.addColorStop(0, rgba(seal, 0.14))
        halo.addColorStop(1, rgba(seal, 0))
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 90, 0, TAU)
        ctx.fill()

        const ring = 7 + Math.sin(now / 420) * 1.2
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, ring, 0, TAU)
        ctx.strokeStyle = rgba(seal, 0.72)
        ctx.lineWidth = 1.2
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 2.2, 0, TAU)
        ctx.fillStyle = rgba(seal, 0.9)
        ctx.fill()

        for (let i = 0; i < centers.length; i++) {
          const c = centers[i]
          const d = Math.hypot(c.x - pointer.x, c.y - pointer.y)
          if (d > 260 || d < 1) continue
          const alpha = (1 - d / 260) * 0.55
          ctx.beginPath()
          ctx.moveTo(pointer.x, pointer.y)
          ctx.lineTo(c.x, c.y)
          ctx.strokeStyle = rgba(seal, alpha)
          ctx.lineWidth = 1.1
          ctx.stroke()
          const tt = (now * 0.0009 + i * 0.23) % 1
          ctx.beginPath()
          ctx.arc(pointer.x + (c.x - pointer.x) * tt, pointer.y + (c.y - pointer.y) * tt, 2.2, 0, TAU)
          ctx.fillStyle = rgba(seal, alpha + 0.2)
          ctx.fill()
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        const t = (now - rp.t0) / rp.dur
        if (t >= 1) {
          ripples.splice(i, 1)
          continue
        }
        if (t < 0) continue
        const ease = 1 - Math.pow(1 - t, 3)
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, 10 + ease * rp.maxR, 0, TAU)
        ctx.strokeStyle = rgba(seal, (1 - t) * 0.5)
        ctx.lineWidth = 1.6 * (1 - t) + 0.4
        ctx.stroke()
      }
    }

    const frame = (now: number) => {
      draw(now)
      if (!reduce) raf = requestAnimationFrame(frame)
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(stage)
    window.addEventListener('resize', resize)
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', onLeave)
    stage.addEventListener('pointerdown', onDown)

    if (reduce) draw(performance.now())
    else raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
      window.removeEventListener('resize', resize)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
      stage.removeEventListener('pointerdown', onDown)
    }
  }, [theme])

  return (
    <div
      ref={stageRef}
      className="relative h-[300px] w-full cursor-crosshair select-none sm:h-[360px] lg:h-[420px]"
      aria-label={labels.join(' · ')}
      data-testid="constellation-stage"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      {CHIPS.map((chip, i) => (
        <span
          key={chip.key}
          ref={(el) => {
            chipRefs.current[i] = el
          }}
          className="stage-chip"
          style={{ ...chip.pos, '--i': i } as CSSProperties}
        >
          {chip.icon}
          <span>{labels[i]}</span>
        </span>
      ))}
    </div>
  )
}
