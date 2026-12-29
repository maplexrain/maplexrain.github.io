import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { Plus, RotateCcw } from 'lucide-react'
import { useI18n } from '../i18n'
import { EASE } from './ui/motion'
import { elbow, labelWidth } from './ui/topology'

const VB_W = 460
const VB_H = 490
const GOAL = { x: 44, y: 245 }
const ROUTE = { x: 156, y: 245 }
const COL_B = 276
const MAX_SPACING = 54
const MAX_SPREAD = 420
const INITIAL = ['route', 'prereq', 'resp', 'photo', 'lab']
const SPRING = { type: 'spring' as const, stiffness: 210, damping: 28 }

/** Hero 右侧：确定性布局的精确拓扑图。节点随生长数量自动重新均分纵向空间，点击可检视产物 */
export function HeroTopology() {
  const { t } = useI18n()
  const nodes = t.hero.nodes
  const [grown, setGrown] = useState<string[]>(INITIAL)
  const [selected, setSelected] = useState<string>('route')
  const [fresh, setFresh] = useState<string | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 110, damping: 22 })
  const sy = useSpring(py, { stiffness: 110, damping: 22 })

  const children = grown.filter((id) => id !== 'route')
  const count = Math.max(1, children.length)
  const spacing = count > 1 ? Math.min(MAX_SPACING, MAX_SPREAD / (count - 1)) : 0
  const firstY = GOAL.y - (spacing * (count - 1)) / 2
  const yOf = (id: string) => firstY + Math.max(0, children.indexOf(id)) * spacing

  const sprout = () => {
    const next = nodes.find((n) => !grown.includes(n.id))
    if (!next) return
    setGrown((prev) => [...prev, next.id])
    setSelected(next.id)
    setFresh(next.id)
  }

  const reset = () => {
    setGrown(INITIAL)
    setSelected('route')
    setFresh(null)
  }

  const current = nodes.find((n) => n.id === selected) ?? nodes[0]
  const remaining = nodes.length - grown.length
  const goalOut = GOAL.x + 7 + labelWidth(t.hero.seedLabel) + 8
  const routeOut = ROUTE.x + 7 + labelWidth(nodes[0].label) + 8

  return (
    <div className="border border-line bg-panel/50">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="mono-label">{t.hero.graphTitle}</span>
        <span className="mono-label text-ink">
          {String(grown.length).padStart(2, '0')} / {String(nodes.length).padStart(2, '0')}
        </span>
      </div>

      <div
        ref={wrapRef}
        onPointerMove={(e) => {
          const rect = wrapRef.current?.getBoundingClientRect()
          if (!rect) return
          px.set(((e.clientX - rect.left) / rect.width - 0.5) * -10)
          py.set(((e.clientY - rect.top) / rect.height - 0.5) * -10)
        }}
        onPointerLeave={() => {
          px.set(0)
          py.set(0)
        }}
        className="relative overflow-hidden px-2 py-3"
      >
        <motion.svg
          style={{ x: sx, y: sy }}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="h-auto w-full"
          role="img"
          aria-label={t.hero.graphTitle}
        >
          {children.map((id) => {
            const d = elbow(routeOut, ROUTE.y, COL_B - 7, yOf(id))
            const active = selected === id
            return (
              <g key={`edge-${id}`}>
                <motion.path
                  fill="none"
                  stroke={active ? 'var(--accent)' : 'var(--line-strong)'}
                  strokeWidth={1}
                  initial={{ d, pathLength: fresh === id ? 0 : 1 }}
                  animate={{ d, pathLength: 1 }}
                  transition={{ d: SPRING, pathLength: { duration: 0.75, ease: EASE } }}
                />
                {active && (
                  <motion.path
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    className="packet"
                    initial={false}
                    animate={{ d }}
                    transition={SPRING}
                  />
                )}
              </g>
            )
          })}

          <path
            d={elbow(goalOut, GOAL.y, ROUTE.x - 7, ROUTE.y)}
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth={1}
          />

          <g>
            <rect x={GOAL.x - 5} y={GOAL.y - 5} width={10} height={10} fill="var(--accent)" />
            <text x={GOAL.x + 13} y={GOAL.y + 4} className="fill-ink text-[11px]">
              {t.hero.seedLabel}
            </text>
          </g>

          <g>
            <rect
              x={ROUTE.x - 5}
              y={ROUTE.y - 5}
              width={10}
              height={10}
              fill={selected === 'route' ? 'var(--accent)' : 'var(--bg)'}
              stroke={selected === 'route' ? 'var(--accent)' : 'var(--line-strong)'}
              strokeWidth={1}
            />
            <text x={ROUTE.x + 13} y={ROUTE.y + 4} className="fill-muted text-[11px]">
              {nodes[0].label}
            </text>
          </g>

          {children.map((id) => {
            const node = nodes.find((n) => n.id === id)
            if (!node) return null
            const active = selected === id
            const y = yOf(id)
            const idx = nodes.findIndex((n) => n.id === id) + 1
            return (
              <motion.g
                key={id}
                role="button"
                tabIndex={0}
                aria-label={node.label}
                onClick={() => setSelected(id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelected(id)
                  }
                }}
                className="cursor-pointer outline-none"
                initial={{ y, opacity: fresh === id ? 0 : 1, x: fresh === id ? -10 : 0 }}
                animate={{ y, opacity: 1, x: 0 }}
                transition={SPRING}
              >
                <rect
                  x={COL_B - 5}
                  y={-5}
                  width={10}
                  height={10}
                  fill={active ? 'var(--accent)' : 'var(--bg)'}
                  stroke={active ? 'var(--accent)' : 'var(--line-strong)'}
                  strokeWidth={1}
                />
                {active && (
                  <rect x={COL_B - 9} y={-9} width={18} height={18} fill="none" stroke="var(--accent)" strokeOpacity={0.35} />
                )}
                <text x={COL_B + 15} y={4} className={active ? 'fill-ink text-[11px]' : 'fill-muted text-[11px]'}>
                  {node.label}
                </text>
                <text x={VB_W - 8} y={4} textAnchor="end" className="fill-faint font-mono text-[10px]">
                  {String(idx).padStart(2, '0')}
                </text>
              </motion.g>
            )
          })}
        </motion.svg>
      </div>

      <div className="border-t border-line px-4 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <span className="mono-label text-accent">{t.hero.nodeDetailType}</span>
          <span className="mono-label truncate">{current.type}</span>
        </div>
        <p className="mt-2 text-sm font-medium text-ink">{current.label}</p>
        <p className="mt-1 text-[12px] leading-relaxed text-muted">{current.desc}</p>
      </div>

      <div className="flex items-center gap-2 border-t border-line px-4 py-3">
        <button
          type="button"
          onClick={sprout}
          disabled={!remaining}
          className="inline-flex h-9 items-center gap-2 bg-accent px-3.5 text-[13px] font-medium text-accent-ink transition-transform duration-150 active:scale-[0.98] disabled:opacity-40"
        >
          <Plus size={14} />
          {t.hero.sproutBtn}
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-9 items-center gap-2 border border-line-strong px-3 text-[13px] text-ink transition-colors hover:border-ink"
        >
          <RotateCcw size={13} />
          {t.hero.resetBtn}
        </button>
        <span className="mono-label ml-auto hidden sm:inline">{t.ui.heroHint}</span>
      </div>
    </div>
  )
}
