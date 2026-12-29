import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Plus, RotateCcw, Sparkles } from 'lucide-react'
import { useI18n } from '@/i18n'

interface SimNode {
  id: string
  x: number
  y: number
  tx: number
  ty: number
  vx: number
  vy: number
  bornAt: number
  size: number
}

interface EdgeSpec {
  from: string
  to: string
}

// Normalized layout anchors (relative to canvas width/height)
const ANCHORS: Record<string, { x: number; y: number }> = {
  seed: { x: 0.16, y: 0.52 },
  route: { x: 0.4, y: 0.47 },
  prereq: { x: 0.37, y: 0.19 },
  resp: { x: 0.65, y: 0.34 },
  photo: { x: 0.62, y: 0.71 },
  lab: { x: 0.88, y: 0.18 },
  class: { x: 0.87, y: 0.63 },
  open: { x: 0.89, y: 0.39 },
  closed: { x: 0.63, y: 0.9 },
  web: { x: 0.36, y: 0.8 },
  mistake: { x: 0.86, y: 0.88 },
}

const INITIAL_IDS = ['seed', 'route', 'prereq', 'resp', 'lab', 'open']
const GROW_ORDER = ['prereq', 'lab', 'open', 'photo', 'class', 'closed', 'web', 'mistake', 'resp', 'route']

const PARENT_OF: Record<string, string> = {
  route: 'seed',
  prereq: 'route',
  resp: 'route',
  photo: 'route',
  lab: 'resp',
  class: 'route',
  open: 'resp',
  closed: 'route',
  web: 'resp',
  mistake: 'closed',
}

const EDGES: EdgeSpec[] = Object.entries(PARENT_OF).map(([to, from]) => ({ from, to }))

function quadraticPoint(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, t: number) {
  const mt = 1 - t
  return {
    x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
    y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
  }
}

export function HeroGraph() {
  const { t, locale } = useI18n()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const nodesRef = useRef<SimNode[]>([])
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false })
  const selectedRef = useRef<string | null>(null)
  const visibleRef = useRef<boolean>(true)
  const labelsRef = useRef<Record<string, string>>({})
  const seedLabelRef = useRef<string>('')

  const [sproutedCount, setSproutedCount] = useState(INITIAL_IDS.length - 1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  // Sync labels ref for canvas rendering without restarting simulation
  useEffect(() => {
    const map: Record<string, string> = {}
    for (const n of t.hero.nodes) map[n.id] = n.label
    labelsRef.current = map
    seedLabelRef.current = t.hero.seedLabel
  }, [t, locale])

  const spawnNode = useCallback((id: string) => {
    const canvas = canvasRef.current
    const w = canvas?.clientWidth || 560
    const h = canvas?.clientHeight || 480
    const anchor = ANCHORS[id] || { x: 0.6, y: 0.5 }
    const parentId = PARENT_OF[id]
    const parent = nodesRef.current.find((n) => n.id === parentId) || nodesRef.current[0]
    const startX = parent ? parent.x : w * anchor.x
    const startY = parent ? parent.y : h * anchor.y
    nodesRef.current.push({
      id,
      x: startX,
      y: startY,
      tx: w * anchor.x,
      ty: h * anchor.y,
      vx: 0,
      vy: 0,
      bornAt: performance.now(),
      size: id === 'seed' ? 1.18 : 1,
    })
  }, [])

  const resetGraph = useCallback(() => {
    nodesRef.current = []
    setSelectedId(null)
    selectedRef.current = null
    for (const id of INITIAL_IDS) spawnNode(id)
    setSproutedCount(INITIAL_IDS.length - 1)
  }, [spawnNode])
  useEffect(() => {
    resetGraph()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep anchors responsive to canvas resize
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const ro = new ResizeObserver(() => {
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      for (const n of nodesRef.current) {
        const a = ANCHORS[n.id]
        if (a) {
          n.tx = w * a.x
          n.ty = h * a.y
        }
      }
    })
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visibleRef.current = e.isIntersecting
      },
      { threshold: 0.05 },
    )
    io.observe(wrap)
    return () => io.disconnect()
  }, [])

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let css = getComputedStyle(document.documentElement)
    let colors = {
      paper: css.getPropertyValue('--elevated').trim(),
      ink: css.getPropertyValue('--ink').trim(),
      muted: css.getPropertyValue('--muted').trim(),
      faint: css.getPropertyValue('--faint').trim(),
      seal: css.getPropertyValue('--seal').trim(),
      sealOn: css.getPropertyValue('--seal-on').trim(),
      moss: css.getPropertyValue('--moss').trim(),
      line: css.getPropertyValue('--line-strong').trim(),
      surface: css.getPropertyValue('--sunken').trim(),
    }

    const refreshColors = () => {
      css = getComputedStyle(document.documentElement)
      colors = {
        paper: css.getPropertyValue('--elevated').trim(),
        ink: css.getPropertyValue('--ink').trim(),
        muted: css.getPropertyValue('--muted').trim(),
        faint: css.getPropertyValue('--faint').trim(),
        seal: css.getPropertyValue('--seal').trim(),
        sealOn: css.getPropertyValue('--seal-on').trim(),
        moss: css.getPropertyValue('--moss').trim(),
        line: css.getPropertyValue('--line-strong').trim(),
        surface: css.getPropertyValue('--sunken').trim(),
      }
    }

    const mo = new MutationObserver(refreshColors)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      for (const n of nodesRef.current) {
        const a = ANCHORS[n.id]
        if (a) {
          n.tx = w * a.x
          n.ty = h * a.y
        }
      }
    }
    resize()
    window.addEventListener('resize', resize)

    const cardRect = (n: SimNode) => {
      const label = n.id === 'seed' ? seedLabelRef.current || 'Goal' : labelsRef.current[n.id] || n.id
      ctx.font = `${n.id === 'seed' ? 600 : 500} ${n.id === 'seed' ? 13 : 12}px "Inter", "PingFang SC", "Microsoft YaHei", sans-serif`
      const textW = ctx.measureText(label).width
      const w = Math.max(72, textW + (n.id === 'seed' ? 44 : 40))
      const h = n.id === 'seed' ? 40 : 34
      return { w, h }
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!visibleRef.current) return

      const w = wrap.clientWidth
      const h = wrap.clientHeight
      ctx.clearRect(0, 0, w, h)

      const nodes = nodesRef.current
      const byId = new Map(nodes.map((n) => [n.id, n]))

      // Physics: springs to anchor + separation + cursor parting + slight organic drift
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const driftX = reduced ? 0 : Math.sin(now * 0.0007 + i * 1.7) * 8
        const driftY = reduced ? 0 : Math.cos(now * 0.0009 + i * 2.3) * 7
        n.vx += (n.tx + driftX - n.x) * 0.018
        n.vy += (n.ty + driftY - n.y) * 0.018

        for (let j = 0; j < nodes.length; j++) {
          if (i === j) continue
          const o = nodes[j]
          const dx = n.x - o.x
          const dy = n.y - o.y
          const d2 = dx * dx + dy * dy
          const minDist = 108
          if (d2 < minDist * minDist && d2 > 0.01) {
            const d = Math.sqrt(d2)
            const f = ((minDist - d) / minDist) * 0.55
            n.vx += (dx / d) * f
            n.vy += (dy / d) * f
          }
        }

        const m = mouseRef.current
        if (m.active && !reduced) {
          const dx = n.x - m.x
          const dy = n.y - m.y
          const dist = Math.hypot(dx, dy)
          if (dist < 120 && dist > 0.01) {
            const strength = (1 - dist / 120) * 2.1
            n.vx += (dx / dist) * strength
            n.vy += (dy / dist) * strength
          }
        }

        n.vx *= 0.86
        n.vy *= 0.86
        n.x += n.vx
        n.y += n.vy

        // Clamp inside canvas bounds softly
        const r = cardRect(n)
        n.x = Math.max(r.w / 2 + 10, Math.min(w - r.w / 2 - 10, n.x))
        n.y = Math.max(r.h / 2 + 10, Math.min(h - r.h / 2 - 10, n.y))
      }

      const selected = selectedRef.current

      // Draw edges
      for (let ei = 0; ei < EDGES.length; ei++) {
        const e = EDGES[ei]
        const a = byId.get(e.from)
        const b = byId.get(e.to)
        if (!a || !b) continue

        const age = (now - b.bornAt) / 700
        const progress = reduced ? 1 : Math.max(0, Math.min(1, age))
        if (progress <= 0) continue

        const mx = (a.x + b.x) / 2
        const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.12
        const endT = progress

        const highlighted = selected && (a.id === selected || b.id === selected)
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        const steps = 24
        for (let s = 1; s <= steps; s++) {
          const tt = (s / steps) * endT
          const pt = quadraticPoint(a.x, a.y, mx, my, b.x, b.y, tt)
          ctx.lineTo(pt.x, pt.y)
        }
        ctx.strokeStyle = highlighted ? colors.seal : colors.line
        ctx.lineWidth = highlighted ? 1.8 : 1.2
        ctx.stroke()

        // Traveling pulse along edge
        if (!reduced) {
          const tPulse = ((now * 0.00028 + ei * 0.17) % 1) * endT
          const pCurve = quadraticPoint(a.x, a.y, mx, my, b.x, b.y, tPulse)
          ctx.beginPath()
          ctx.arc(pCurve.x, pCurve.y, highlighted ? 3 : 2.2, 0, Math.PI * 2)
          ctx.fillStyle = highlighted ? colors.seal : colors.muted
          ctx.fill()
        }
      }

      // Draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const age = (now - n.bornAt) / 550
        const pop = age < 1 ? Math.max(0.1, 1 - Math.pow(1 - Math.min(1, age), 3)) : 1

        const { w: cw, h: ch } = cardRect(n)
        const isSeed = n.id === 'seed'
        const isSelected = selected === n.id

        // Seed halo
        if (isSeed) {
          const halo = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now * 0.0025)
          ctx.beginPath()
          ctx.arc(n.x, n.y, 34 + halo * 14, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(168, 67, 47, ${0.05 + halo * 0.05})`
          ctx.fill()
        }

        ctx.save()
        ctx.translate(n.x, n.y)
        ctx.scale(pop, pop)

        // Card shadow (simple soft offset)
        ctx.beginPath()
        ctx.roundRect(-cw / 2, -ch / 2, cw, ch, isSeed ? 20 : 10)
        ctx.shadowColor = 'rgba(0, 0, 0, 0.12)'
        ctx.shadowBlur = 14
        ctx.shadowOffsetY = 5
        ctx.fillStyle = isSeed ? colors.seal : isSelected ? colors.paper : colors.paper
        ctx.fill()
        ctx.shadowColor = 'transparent'

        ctx.lineWidth = isSelected ? 2 : 1
        ctx.strokeStyle = isSeed || isSelected ? colors.seal : colors.line
        ctx.stroke()

        // Accent dot
        ctx.beginPath()
        ctx.arc(-cw / 2 + 14, 0, 3.5, 0, Math.PI * 2)
        ctx.fillStyle = isSeed ? colors.sealOn : colors.seal
        ctx.fill()

        // Label
        ctx.font = `${isSeed ? 600 : 500} ${isSeed ? 13 : 12}px "Inter", "PingFang SC", "Microsoft YaHei", sans-serif`
        ctx.fillStyle = isSeed ? colors.sealOn : colors.ink
        ctx.textBaseline = 'middle'
        const label = isSeed ? seedLabelRef.current || 'Goal' : labelsRef.current[n.id] || n.id
        ctx.fillText(label, -cw / 2 + 24, 0.5, cw - 32)

        ctx.restore()
      }
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      mo.disconnect()
    }
  }, [])

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true }
  }

  const handlePointerLeave = () => {
    mouseRef.current.active = false
  }

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const cx = e.clientX - rect.left
    const cy = e.clientY - rect.top
    const hit = [...nodesRef.current].reverse().find((n) => {
      const dx = Math.abs(cx - n.x)
      const dy = Math.abs(cy - n.y)
      return dx < 72 && dy < 24
    })
    const id = hit ? hit.id : null
    selectedRef.current = id
    setSelectedId(id)
  }

  const sproutNext = () => {
    const nextId = GROW_ORDER.find((id) => !nodesRef.current.some((n) => n.id === id))
    if (!nextId) {
      // All sprouted: highlight a random node for feedback
      const ids = Object.keys(ANCHORS).filter((k) => k !== 'seed')
      const pick = ids[Math.floor(Math.random() * ids.length)]
      selectedRef.current = pick
      setSelectedId(pick)
      return
    }
    spawnNode(nextId)
    selectedRef.current = nextId
    setSelectedId(nextId)
    setSproutedCount((c) => c + 1)
    const nodeMeta = t.hero.nodes.find((n) => n.id === nextId)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    setToast(
      locale === 'zh'
        ? `点击 learn → 创建并讲解「${nodeMeta?.label ?? nextId}」`
        : `learn clicked → creating & teaching “${nodeMeta?.label ?? nextId}”`,
    )
    toastTimer.current = window.setTimeout(() => setToast(null), 2800)
  }

  const selectedMeta = t.hero.nodes.find((n) => n.id === selectedId)

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-line bg-elevated/90 shadow-[var(--shadow-soft)] backdrop-blur">
      <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-seal/60 block" />
            <i className="h-2.5 w-2.5 rounded-full bg-ochre/60 block" />
            <i className="h-2.5 w-2.5 rounded-full bg-moss/60 block" />
          </span>
          <span className="ml-1 text-xs font-medium text-ink sm:text-[13px]">{t.hero.graphTitle}</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-faint">manifest.json</span>
      </div>

      <div ref={wrapRef} className="relative h-[390px] sm:h-[460px] dot-grid overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleCanvasClick}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          aria-label={t.hero.graphTitle}
        />

        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast}
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              className="pointer-events-none absolute left-1/2 top-3 z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-seal/25 bg-paper/95 px-3 py-1.5 text-[11px] font-medium text-seal shadow-md backdrop-blur"
            >
              <Sparkles size={12} />
              {toast}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {selectedMeta ? (
            <motion.div
              key={selectedMeta.id}
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl border border-line bg-paper/95 p-3.5 shadow-lg backdrop-blur-md sm:left-auto sm:right-4 sm:w-[290px]"
            >
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-seal">
                <span>{t.hero.nodeDetailType}</span>
                <span>{sproutedCount + 1}/10</span>
              </div>
              <div className="mt-1.5 text-sm font-semibold text-ink">{selectedMeta.label}</div>
              <div className="mt-0.5 font-mono text-[11px] text-faint">{selectedMeta.type}</div>
              <p className="mt-2 text-xs leading-relaxed text-muted">{selectedMeta.desc}</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-2.5 border-t border-line bg-elevated px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-[11px] leading-snug text-faint">{t.hero.graphHint}</p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={sproutNext}
            className="inline-flex items-center gap-1.5 rounded-full bg-seal px-3.5 py-1.5 text-xs font-medium text-seal-on hover:bg-seal-strong transition-colors cursor-pointer"
          >
            <Plus size={13} />
            {t.hero.sproutBtn}
          </button>
          <button
            type="button"
            onClick={resetGraph}
            className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
          >
            <RotateCcw size={12} />
            {t.hero.resetBtn}
          </button>
        </div>
      </div>
    </div>
  )
}
