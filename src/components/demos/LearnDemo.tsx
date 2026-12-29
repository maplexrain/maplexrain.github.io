import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, RotateCcw } from 'lucide-react'
import { useI18n } from '../../i18n'
import { EASE } from '../ui/motion'
import { elbow, labelWidth } from '../ui/topology'

const INITIAL = ['enzyme', 'tca']
const VIEW_W = 560
const VIEW_H = 300
const GOAL = { x: 34, y: 150 }
const ROUTE = { x: 150, y: 150 }
const COL = 296
const MAX_SPACING = 48
const MAX_SPREAD = 236
const SPRING = { type: 'spring' as const, stiffness: 210, damping: 28 }

/** 由 id 派生稳定的短哈希，仅用于演示磁盘文件名 */
function shortHash(id: string) {
  let h = 2166136261
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 6)
}

/** 演示 01：点击即学 —— 惰性生长与写前查重 */
export function LearnDemo() {
  const { t } = useI18n()
  const d = t.learnDemo
  const items = d.items
  const [existing, setExisting] = useState<string[]>(INITIAL)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [fresh, setFresh] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'reuse' | 'create'>('idle')
  const [trace, setTrace] = useState<{ key: number; lines: string[] } | null>(null)

  const prereq = items.filter((i) => i.kind.includes('前置'))
  const chapters = items.filter((i) => !i.kind.includes('前置'))

  const count = Math.max(1, existing.length)
  const spacing = count > 1 ? Math.min(MAX_SPACING, MAX_SPREAD / (count - 1)) : 0
  const firstY = GOAL.y - (spacing * (count - 1)) / 2
  const yOf = (id: string) => firstY + Math.max(0, existing.indexOf(id)) * spacing
  const goalOut = GOAL.x + 7 + labelWidth(t.hero.seedLabel) + 8
  const routeOut = ROUTE.x + 7 + labelWidth(t.ui.routeDoc) + 8

  const handleLearn = (id: string) => {
    const item = items.find((i) => i.id === id)
    if (!item) return
    const exists = existing.includes(id)
    setActiveId(id)
    if (exists) {
      setStatus('reuse')
      setTrace({
        key: Date.now(),
        lines: [`api.node.search("${item.label}") → hit`, d.statusOpenExisting],
      })
    } else {
      setExisting((prev) => [...prev, id])
      setFresh(id)
      setStatus('create')
      setTrace({
        key: Date.now(),
        lines: [
          `api.node.search("${item.label}") → miss`,
          `node.create(#${shortHash(id)}) + write ${item.label}.md`,
          d.statusCreateNew,
        ],
      })
    }
  }

  const reset = () => {
    setExisting(INITIAL)
    setActiveId(null)
    setFresh(null)
    setStatus('idle')
    setTrace(null)
  }

  const lesson = activeId ? d.lesson[activeId as keyof typeof d.lesson] : null
  const formula = (lesson as { formula?: string } | null)?.formula
  const statusText =
    status === 'reuse' ? d.statusOpenExisting : status === 'create' ? d.statusCreateNew : d.statusIdle

  return (
    <div>
      <div className="grid lg:grid-cols-12">
        {/* 路线文档 */}
        <div className="border-b border-line lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-mono text-[12px] text-ink">{d.docTitle}</p>
              <p className="mt-1 text-[11px] text-faint">{d.docMeta}</p>
            </div>
            <button
              type="button"
              onClick={reset}
              className="mono-label inline-flex shrink-0 items-center gap-1.5 border border-line px-2 py-1 transition-colors hover:border-line-strong hover:text-ink"
            >
              <RotateCcw size={11} />
              {t.ui.reset}
            </button>
          </div>

          <div className="px-4 py-4">
            <p className="mono-label">{d.prereqTitle}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {prereq.map((item) => {
                const on = existing.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLearn(item.id)}
                    className={`group inline-flex items-center gap-2 border px-2.5 py-1.5 text-[12px] transition-colors ${
                      activeId === item.id
                        ? 'border-accent text-ink'
                        : 'border-line-strong text-muted hover:border-ink hover:text-ink'
                    }`}
                  >
                    <span className="mono-label text-accent">learn</span>
                    <span className="underline decoration-dotted underline-offset-4">{item.label}</span>
                    {on && <span className="h-1.5 w-1.5 bg-ok" title={d.initialBadge} />}
                  </button>
                )
              })}
            </div>

            <p className="mono-label mt-6">{d.chaptersTitle}</p>
            <div className="mt-3 border border-line">
              {chapters.map((item, i) => {
                const on = existing.includes(item.id)
                const active = activeId === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLearn(item.id)}
                    className={`flex w-full items-center gap-3 border-b border-line px-3 py-2.5 text-left transition-colors last:border-b-0 ${
                      active ? 'bg-panel' : 'hover:bg-panel/60'
                    }`}
                  >
                    <span className="mono-label w-14 shrink-0">{item.kind}</span>
                    <span className="flex-1 truncate text-[13px] text-ink">{item.label}</span>
                    {on ? (
                      <span className="mono-label inline-flex items-center gap-1.5 text-ok">
                        <span className="h-1.5 w-1.5 bg-ok" />
                        {d.initialBadge}
                      </span>
                    ) : (
                      <span className="mono-label inline-flex items-center gap-1 text-accent">
                        {d.learnBadge}
                        <ArrowUpRight size={11} />
                      </span>
                    )}
                    <span className="mono-label hidden sm:inline">{String(i + 1).padStart(2, '0')}</span>
                  </button>
                )
              })}
            </div>

            <p className="mt-4 text-[12px] leading-relaxed text-faint">{d.emptyHint}</p>
          </div>
        </div>

        {/* 拓扑 + 检视 + 轨迹 */}
        <div className="lg:col-span-7">
          <div className="border-b border-line p-4">
            <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="h-auto w-full" role="img" aria-label={d.docTitle}>
              {existing.map((id) => {
                const path = elbow(routeOut, ROUTE.y, COL - 7, yOf(id))
                const active = activeId === id
                return (
                  <g key={`edge-${id}`}>
                    <motion.path
                      fill="none"
                      stroke={active ? 'var(--accent)' : 'var(--line-strong)'}
                      strokeWidth={1}
                      initial={{ d: path, pathLength: fresh === id ? 0 : 1 }}
                      animate={{ d: path, pathLength: 1 }}
                      transition={{ d: SPRING, pathLength: { duration: 0.7, ease: EASE } }}
                    />
                    {active && (
                      <motion.path
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth={2}
                        className="packet"
                        initial={false}
                        animate={{ d: path }}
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
                  fill="var(--bg)"
                  stroke="var(--line-strong)"
                  strokeWidth={1}
                />
                <text x={ROUTE.x + 13} y={ROUTE.y + 4} className="fill-muted text-[11px]">
                  {t.ui.routeDoc}
                </text>
              </g>

              {existing.map((id) => {
                const item = items.find((i) => i.id === id)
                if (!item) return null
                const active = activeId === id
                const y = yOf(id)
                return (
                  <motion.g
                    key={id}
                    role="button"
                    tabIndex={0}
                    aria-label={item.label}
                    onClick={() => handleLearn(id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleLearn(id)
                      }
                    }}
                    className="cursor-pointer outline-none"
                    initial={{ y, opacity: fresh === id ? 0 : 1, x: fresh === id ? -10 : 0 }}
                    animate={{ y, opacity: 1, x: 0 }}
                    transition={SPRING}
                  >
                    <rect
                      x={COL - 5}
                      y={-5}
                      width={10}
                      height={10}
                      fill={active ? 'var(--accent)' : 'var(--bg)'}
                      stroke={active ? 'var(--accent)' : 'var(--line-strong)'}
                      strokeWidth={1}
                    />
                    <text x={COL + 15} y={4} className={active ? 'fill-ink text-[11px]' : 'fill-muted text-[11px]'}>
                      {item.label}
                    </text>
                    <text x={VIEW_W - 6} y={4} textAnchor="end" className="fill-faint font-mono text-[10px]">
                      {shortHash(id)}
                    </text>
                  </motion.g>
                )
              })}
            </svg>
          </div>

          <div className="grid sm:grid-cols-2">
            <div className="border-b border-line p-4 sm:border-r sm:border-b-0">
              <div className="flex items-center justify-between">
                <span className="mono-label text-accent">{d.openTabTitle}</span>
                {lesson && <span className="mono-label">{lesson.card}</span>}
              </div>
              {lesson ? (
                <div className="mt-3">
                  <p className="text-sm font-medium text-ink">{lesson.title}</p>
                  {formula && (
                    <p className="mt-2 border border-line px-2.5 py-1.5 font-mono text-[12px] text-ink">{formula}</p>
                  )}
                  <ul className="mt-3 space-y-2">
                    {lesson.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-muted">
                        <span className="mt-1.5 h-px w-2.5 shrink-0 bg-accent" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <p className="mono-label mt-4 normal-case">
                    {t.ui.disk} · nodes/{shortHash(activeId ?? '')}.json
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-[12px] leading-relaxed text-faint">{d.statusIdle}</p>
              )}
            </div>

            <div className="p-4">
              <span className="mono-label">{d.traceTitle}</span>
              <div className="mt-3 space-y-2 font-mono text-[11px]">
                {trace ? (
                  trace.lines.map((line, i) => (
                    <motion.p
                      key={`${trace.key}-${i}`}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.14, ease: EASE }}
                      className="flex gap-2 leading-relaxed text-muted"
                    >
                      <span className="text-accent">›</span>
                      <span>{line}</span>
                    </motion.p>
                  ))
                ) : (
                  <p className="text-faint">api.node.search(…)</p>
                )}
              </div>
              <p className="mt-4 border-t border-line pt-3 text-[12px] leading-relaxed text-ink">{statusText}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 跳转语法 */}
      <div className="border-t border-line p-4">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-[13px] font-medium text-ink">{d.ruleCardTitle}</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{d.ruleCardBody}</p>
          </div>
          <div className="grid grid-cols-2 gap-px border border-line bg-line lg:col-span-7 sm:grid-cols-4">
            {['unyra:learn', 'unyra:nodes/{uuid}', 'unyra:nodes/parent/child', 'unyra:nodes/{uuid}/child'].map(
              (code) => (
                <div key={code} className="bg-bg px-3 py-2.5 font-mono text-[11px] break-all text-muted">
                  {code}
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
