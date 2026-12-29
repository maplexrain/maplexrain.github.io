import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, CheckCircle2, FileText, FolderOpen, GitBranch, MousePointerClick, Sparkles } from 'lucide-react'
import { useI18n } from '@/i18n'

interface LessonInfo {
  title: string
  card: string
  formula?: string
  points: string[]
}

const POSITIONS: Record<string, { x: number; y: number }> = {
  enzyme: { x: 436, y: 28 },
  atp: { x: 436, y: 64 },
  glycolysis: { x: 436, y: 100 },
  tca: { x: 436, y: 135 },
  etc: { x: 436, y: 170 },
  photo: { x: 436, y: 206 },
}

const PRE_EXISTING = ['enzyme']

export function LearnGraphDemo() {
  const { t, locale } = useI18n()
  const d = t.learnDemo
  const [existing, setExisting] = useState<string[]>(PRE_EXISTING)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [status, setStatus] = useState<string>(d.statusIdle)
  const [statusKind, setStatusKind] = useState<'idle' | 'reuse' | 'create'>('idle')
  const [trace, setTrace] = useState<string[]>([])
  const [busyId, setBusyId] = useState<string | null>(null)

  const handleLearn = (id: string, label: string) => {
    if (busyId) return
    if (existing.includes(id)) {
      setActiveId(id)
      setStatus(d.statusOpenExisting)
      setStatusKind('reuse')
      setTrace((prev) =>
        [
          `api.node.search("${label}") → 命中同名节点 → 打开已有页签（复用，不重新生成）`,
          ...prev,
        ].slice(0, 4),
      )
      return
    }

    setBusyId(id)
    setTimeout(() => {
      setExisting((prev) => [...prev, id])
      setActiveId(id)
      setBusyId(null)
      setStatus(d.statusCreateNew)
      setStatusKind('create')
      const shortId = Math.random().toString(16).slice(2, 8)
      setTrace((prev) =>
        [
          `api.node.search("${label}") → 未命中 → 创建节点 #${shortId} → 写入讲义文档`,
          ...prev,
        ].slice(0, 4),
      )
    }, 260)
  }

  const activeItem = d.items.find((i) => i.id === activeId)
  const lessonMap = d.lesson as unknown as Record<string, LessonInfo>
  const lesson: LessonInfo | null = activeId ? lessonMap[activeId] : null

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
        {/* Route document */}
        <div className="rounded-2xl border border-line bg-paper/90 p-5 sm:p-6">
          <div className="flex items-start gap-3 border-b border-line pb-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-seal/10 text-seal">
              <FileText size={19} />
            </span>
            <div className="min-w-0">
              <h4 className="truncate text-sm font-semibold text-ink sm:text-[15px]">{d.docTitle}</h4>
              <p className="mt-1 text-[11px] text-faint">{d.docMeta}</p>
            </div>
          </div>

          {/* Prerequisites */}
          <div className="mt-5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-faint">{d.prereqTitle}</div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {d.items
                .filter((i) => i.id === 'enzyme' || i.id === 'atp')
                .map((item) => {
                  const created = existing.includes(item.id)
                  const active = activeId === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLearn(item.id, item.label)}
                      className={`group inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition-all cursor-pointer ${
                        active
                          ? 'border-seal bg-seal text-seal-on shadow-sm'
                          : 'border-seal/25 bg-seal/5 text-seal hover:bg-seal/12'
                      }`}
                    >
                      <span className="font-mono text-[9px] uppercase opacity-75">learn</span>
                      <span className="underline decoration-dotted underline-offset-4">{item.label}</span>
                      {created ? <CheckCircle2 size={12} className={active ? '' : 'text-moss'} /> : null}
                    </button>
                  )
                })}
            </div>
          </div>

          {/* Chapters */}
          <div className="mt-6">
            <div className="text-[11px] font-mono uppercase tracking-wider text-faint">{d.chaptersTitle}</div>
            <div className="mt-3 space-y-2">
              {d.items
                .filter((i) => !['enzyme', 'atp'].includes(i.id))
                .map((item) => {
                  const created = existing.includes(item.id)
                  const active = activeId === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLearn(item.id, item.label)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-seal/60 bg-seal/8'
                          : 'border-line bg-elevated/70 hover:border-seal/40 hover:bg-elevated'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-[11px] text-faint w-14 shrink-0">{item.kind}</span>
                        <span
                          className={`truncate text-[13px] font-medium ${
                            created ? 'text-ink' : 'text-seal underline decoration-dotted underline-offset-4'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <span className="flex items-center gap-1.5 shrink-0">
                        {busyId === item.id ? (
                          <span className="h-3 w-3 animate-spin rounded-full border border-seal border-t-transparent" />
                        ) : created ? (
                          <span className="rounded-full bg-moss/12 px-2 py-0.5 text-[10px] font-medium text-moss">
                            {d.initialBadge}
                          </span>
                        ) : (
                          <span className="rounded-full bg-sunken px-2 py-0.5 font-mono text-[10px] text-muted">
                            learn
                          </span>
                        )}
                        <ArrowUpRight size={13} className="text-faint" />
                      </span>
                    </button>
                  )
                })}
            </div>
          </div>
        </div>

        {/* Topology + active lesson preview */}
        <div className="flex flex-col gap-5">
          <div className="relative h-[235px] overflow-hidden rounded-2xl border border-line bg-paper/80 dot-grid">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative h-[235px] w-[560px] shrink-0 origin-center scale-[0.54] sm:scale-[0.78] lg:scale-[0.7] xl:scale-95">
                <svg viewBox="0 0 560 235" className="absolute inset-0 z-0 h-full w-full" aria-hidden="true">
                  <path d="M 88 117 L 145 117" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" />
                  {existing.map((id) => {
                    const pos = POSITIONS[id]
                    if (!pos) return null
                    const isActive = activeId === id
                    return (
                      <path
                        key={id}
                        d={`M 231 117 C 296 117, 286 ${pos.y}, 346 ${pos.y}`}
                        fill="none"
                        stroke={isActive ? 'var(--seal)' : 'var(--line-strong)'}
                        strokeWidth={isActive ? 2.2 : 1.5}
                      />
                    )
                  })}
                </svg>

                {/* Goal & route nodes */}
                <div
                  style={{ left: '60px', top: '117px', transform: 'translate(-50%, -50%)' }}
                  className="absolute z-10 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-seal px-3 py-1.5 text-[11px] font-semibold text-seal-on shadow-sm"
                >
                  <GitBranch size={12} />
                  <span>{locale === 'zh' ? '目标' : 'Goal'}</span>
                </div>
                <div
                  style={{ left: '188px', top: '117px', transform: 'translate(-50%, -50%)' }}
                  className="absolute z-10 whitespace-nowrap rounded-lg border border-line bg-elevated px-3 py-1.5 text-[11px] font-medium text-ink shadow-sm"
                >
                  {locale === 'zh' ? '路线文档' : 'Route doc'}
                </div>

                {/* Sprouted nodes */}
                {existing.map((id) => {
                  const pos = POSITIONS[id]
                  const item = d.items.find((i) => i.id === id)
                  if (!pos || !item) return null
                  const active = activeId === id
                  return (
                    <div
                      key={id}
                      style={{ left: `${pos.x}px`, top: `${pos.y}px`, transform: 'translate(-50%, -50%)' }}
                      className="absolute z-10 w-[180px]"
                    >
                      <motion.button
                        type="button"
                        onClick={() => handleLearn(id, item.label)}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                        className={`w-full truncate rounded-lg border px-2.5 py-1.5 text-center text-[11px] font-medium shadow-sm cursor-pointer transition-colors ${
                          active
                            ? 'border-seal bg-seal/10 text-seal ring-2 ring-seal/20'
                            : 'border-line bg-elevated text-ink hover:border-seal/40'
                        }`}
                        title={item.label}
                      >
                        {item.label}
                      </motion.button>
                    </div>
                  )
                })}
              </div>
            </div>

            <span className="absolute bottom-2.5 left-3 z-20 rounded bg-paper/85 px-1.5 py-0.5 font-mono text-[10px] text-faint">
              {existing.length} / {d.items.length} nodes materialized
            </span>
          </div>

          {/* Open tab preview */}
          <div className="rounded-2xl border border-line bg-paper/90 overflow-hidden flex-1">
            <div className="flex items-center gap-2 border-b border-line bg-sunken/50 px-4 pt-2.5">
              {lesson ? (
                <div className="inline-flex items-center gap-2 rounded-t-lg border-x border-t border-line bg-paper px-3 py-2 text-xs font-medium text-ink">
                  <FileText size={12} className="text-seal" />
                  <span className="max-w-[220px] truncate">{lesson.title}</span>
                </div>
              ) : (
                <div className="py-2 text-xs text-faint">{d.openTabTitle}</div>
              )}
            </div>

            <div className="p-4 sm:p-5">
              <div
                className={`mb-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
                  statusKind === 'reuse'
                    ? 'bg-moss/10 text-moss'
                    : statusKind === 'create'
                      ? 'bg-seal/10 text-seal'
                      : 'bg-sunken/70 text-muted'
                }`}
              >
                <Sparkles size={14} className="mt-0.5 shrink-0" />
                <span>{status}</span>
              </div>

              <AnimatePresence mode="wait">
                {lesson ? (
                  <motion.div
                    key={lesson.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28 }}
                  >
                    <h5 className="font-display text-2xl text-ink">{lesson.title}</h5>
                    {lesson.formula ? (
                      <div className="mt-3 rounded-xl border border-line bg-sunken/60 px-4 py-3 text-center font-mono text-sm font-semibold text-seal">
                        {lesson.formula}
                      </div>
                    ) : null}
                    {lesson.card === 'steps' ? (
                      <div className="mt-3 space-y-2.5">
                        {lesson.points.map((p, idx) => (
                          <div key={p} className="flex items-center gap-3 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-seal text-[10px] font-bold text-seal-on">
                              {idx + 1}
                            </span>
                            <span>{p.replace(/^\d+\.\s*/, '')}</span>
                          </div>
                        ))}
                      </div>
                    ) : lesson.card === 'compare' ? (
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {lesson.points.map((p, idx) => (
                          <div
                            key={p}
                            className={`rounded-xl border p-3 text-xs leading-relaxed ${
                              idx % 2 === 0 ? 'border-seal/20 bg-seal/5 text-ink' : 'border-line bg-sunken/50 text-muted'
                            }`}
                          >
                            {p}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <ul className="mt-3 space-y-2 rounded-xl border-l-2 border-seal bg-elevated p-3.5">
                        {lesson.points.map((p) => (
                          <li key={p} className="flex items-start gap-2 text-xs leading-relaxed text-ink">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-seal" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-6 text-center"
                  >
                    <MousePointerClick size={28} className="text-seal/60 animate-float" />
                    <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted">{d.emptyHint}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Trace + linking syntax rules */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-sunken/45 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink">
            <FolderOpen size={14} className="text-seal" />
            {d.traceTitle}
          </div>
          {trace.length ? (
            <div className="mt-3 space-y-2">
              {trace.map((line, i) => (
                <div key={`${line}-${i}`} className="truncate font-mono text-[11px] text-muted" title={line}>
                  <span className="text-faint mr-2">›</span>
                  {line}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-faint">{d.statusIdle}</p>
          )}
          {activeItem ? (
            <div className="mt-3 text-[11px] text-faint">{activeItem.label}</div>
          ) : null}
        </div>

        <div className="rounded-2xl border border-line bg-elevated p-4 sm:p-5">
          <div className="text-xs font-semibold text-ink">{d.ruleCardTitle}</div>
          <p className="mt-2 text-xs leading-relaxed text-muted">{d.ruleCardBody}</p>
          <div className="mt-3 flex flex-wrap gap-2 font-mono text-[10px] text-seal">
            <span className="rounded bg-seal/8 px-2 py-1">unyra:learn</span>
            <span className="rounded bg-seal/8 px-2 py-1">unyra:nodes/{`{uuid}`}</span>
            <span className="rounded bg-seal/8 px-2 py-1">
              {locale === 'zh' ? 'unyra:nodes/高中生物/细胞代谢' : 'unyra:nodes/Biology/Metabolism'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
