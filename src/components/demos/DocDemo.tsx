import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { RefreshCw } from 'lucide-react'
import { useI18n } from '../../i18n'
import { EASE } from '../ui/motion'

type Chunk = { text: string; maskable: boolean }
type FnId = 'inv' | 'sqrt' | 'ln'

interface SegmenterLike {
  segment: (input: string) => Iterable<{ segment: string; isWordLike?: boolean }>
}

/** 按 Intl.Segmenter 切词，再合并成 2–4 词块（与应用的记忆模式一致） */
function buildChunks(sentences: string[]): Chunk[] {
  const Ctor = (Intl as unknown as { Segmenter?: new (locale: string, opts: { granularity: string }) => SegmenterLike })
    .Segmenter
  const segmenter = Ctor ? new Ctor('zh', { granularity: 'word' }) : null
  const chunks: Chunk[] = []

  for (const raw of sentences) {
    if (raw.startsWith('formula:')) {
      chunks.push({ text: raw.slice(8), maskable: false })
      continue
    }
    if (!segmenter) {
      chunks.push({ text: raw, maskable: true })
      continue
    }
    let buffer = ''
    let words = 0
    let size = 3
    for (const part of segmenter.segment(raw)) {
      buffer += part.segment
      if (part.isWordLike) words += 1
      if (words >= size) {
        chunks.push({ text: buffer, maskable: true })
        buffer = ''
        words = 0
        size = size >= 4 ? 2 : size + 1
      }
    }
    if (buffer.trim()) chunks.push({ text: buffer, maskable: words >= 2 })
  }
  return chunks
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const X = (x: number) => 40 + ((x + 6) / 12) * 480
const Y = (y: number) => 100 - y * 30

function evalFn(id: FnId, x: number): number | null {
  if (id === 'inv') {
    const den = x * x - 9
    return Math.abs(den) < 1e-6 ? null : 1 / den
  }
  if (id === 'sqrt') return 4 - x < 0 ? null : Math.sqrt(4 - x)
  const arg = x * x - 1
  return arg <= 0 ? null : Math.log(arg)
}

function curvePath(id: FnId) {
  let d = ''
  let pen = false
  for (let x = -6; x <= 6.0001; x += 0.02) {
    const y = evalFn(id, x)
    if (y === null || !Number.isFinite(y) || Math.abs(y) > 3.2) {
      pen = false
      continue
    }
    d += `${pen ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)} `
    pen = true
  }
  return d
}

/** 演示 03：讲义与实验室 —— 记忆模式 / 选中正文 1·2·3 / 超级实验室 */
export function DocDemo() {
  const { t } = useI18n()
  const d = t.docDemo
  const [mode, setMode] = useState<'memory' | 'annotate' | 'lab'>('memory')

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <div role="tablist" aria-label={d.modes[0].label} className="flex border border-line">
          {d.modes.map((item) => {
            const on = mode === item.id
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={on}
                onClick={() => setMode(item.id as typeof mode)}
                className={`relative px-3 py-1.5 text-[12px] transition-colors ${
                  on ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
                {on && (
                  <motion.span
                    layoutId="docmode-underline"
                    className="absolute inset-x-0 bottom-0 h-px bg-accent"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </button>
            )
          })}
        </div>
        <span className="mono-label ml-auto hidden sm:inline">
          {String(d.modes.findIndex((m) => m.id === mode) + 1).padStart(2, '0')} / 03
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.26, ease: EASE }}
        >
          {mode === 'memory' && <MemoryMode />}
          {mode === 'annotate' && <AnnotateMode />}
          {mode === 'lab' && <LabMode />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function MemoryMode() {
  const { t } = useI18n()
  const d = t.docDemo
  const [coverage, setCoverage] = useState(45)
  const [seed, setSeed] = useState(1)
  const [hover, setHover] = useState<number | null>(null)
  const [pins, setPins] = useState<Set<number>>(new Set())

  const chunks = useMemo(() => buildChunks(d.sentences), [d.sentences])

  const masked = useMemo(() => {
    const rng = mulberry32(seed * 7919 + 13)
    const set = new Set<number>()
    chunks.forEach((chunk, i) => {
      if (chunk.maskable && rng() < coverage / 100) set.add(i)
    })
    return set
  }, [chunks, seed, coverage])

  const maskableTotal = chunks.filter((c) => c.maskable).length

  const togglePin = (i: number) => {
    setPins((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  return (
    <div className="grid lg:grid-cols-12">
      <div className="border-b border-line p-4 lg:col-span-8 lg:border-r lg:border-b-0 lg:p-6">
        <p className="text-sm font-medium text-ink">{d.memoryTitle}</p>
        <p className="mt-2 max-w-[62ch] text-[12px] leading-relaxed text-muted">{d.memorySub}</p>

        <p className="mt-6 text-[15px] leading-[2.15] text-ink">
          {chunks.map((chunk, i) => {
            if (!chunk.maskable) {
              return (
                <span key={`f-${i}`} className="font-mono text-[13px] text-accent">
                  {chunk.text}
                </span>
              )
            }
            const isMasked = masked.has(i)
            const revealed = hover === i || pins.has(i)
            return (
              <motion.span
                key={`${seed}-${coverage}-${i}`}
                initial={isMasked ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, ease: EASE }}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onClick={() => isMasked && togglePin(i)}
                data-reveal={!isMasked || revealed}
                className={`inline-block px-[1px] ${isMasked ? 'mask-block cursor-pointer' : ''}`}
              >
                {chunk.text}
              </motion.span>
            )
          })}
        </p>
      </div>

      <div className="p-4 lg:col-span-4 lg:p-6">
        <div className="flex items-center justify-between">
          <span className="mono-label">{d.coverageLabel}</span>
          <span className="mono-label text-ink">{coverage}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={80}
          step={5}
          value={coverage}
          aria-label={d.coverageLabel}
          onChange={(e) => setCoverage(Number(e.target.value))}
          className="hairline-range mt-2"
        />

        <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
          <span className="mono-label">{d.maskedCount}</span>
          <span className="mono-label text-ink">
            {String(masked.size).padStart(2, '0')} / {String(maskableTotal).padStart(2, '0')}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
          <span className="mono-label">{d.hoverReveal}</span>
          <span className="h-2 w-8 bg-[var(--mask)]" />
        </div>

        <button
          type="button"
          onClick={() => {
            setSeed((s) => s + 1)
            setPins(new Set())
          }}
          className="mt-6 inline-flex h-9 w-full items-center justify-center gap-2 border border-line-strong text-[13px] text-ink transition-colors hover:border-ink"
        >
          <RefreshCw size={13} />
          {d.resetSeed}
        </button>
      </div>
    </div>
  )
}

function AnnotateMode() {
  const { t } = useI18n()
  const d = t.docDemo
  const terms = d.terms
  const [sel, setSel] = useState<number | null>(null)
  const [marked, setMarked] = useState<Set<number>>(new Set())
  const [entries, setEntries] = useState<Array<{ key: number; kind: 'explain' | 'note'; term: string; text: string }>>(
    [],
  )
  const [composing, setComposing] = useState<{ term: string; value: string } | null>(null)
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const termRefs = useRef<Array<HTMLButtonElement | null>>([])

  const select = (i: number) => {
    setSel(i)
    const btn = termRefs.current[i]
    const box = containerRef.current?.getBoundingClientRect()
    if (!btn || !box) return
    const rect = btn.getBoundingClientRect()
    setMenuPos({ x: rect.left - box.left, y: rect.top - box.top })
  }

  const act = (kind: 1 | 2 | 3) => {
    if (sel === null) return
    const term = terms[sel]
    if (kind === 1) {
      setEntries((prev) => [{ key: Date.now(), kind: 'explain', term: term.word, text: term.explain }, ...prev])
    } else if (kind === 2) {
      setComposing({ term: term.word, value: '' })
    } else {
      setMarked((prev) => {
        const next = new Set(prev)
        if (next.has(sel)) next.delete(sel)
        else next.add(sel)
        return next
      })
    }
  }

  useEffect(() => {
    if (sel === null) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        e.preventDefault()
        act(Number(e.key) as 1 | 2 | 3)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const parts: Array<{ text: string; termIndex: number | null }> = []
  let rest = d.annotateParagraph
  let guard = 0
  while (rest.length && guard < 40) {
    guard += 1
    const hits = terms
      .map((term, i) => ({ i, idx: rest.indexOf(term.word) }))
      .filter((h) => h.idx >= 0)
      .sort((a, b) => a.idx - b.idx)
    const hit = hits[0]
    if (!hit) {
      parts.push({ text: rest, termIndex: null })
      break
    }
    if (hit.idx > 0) parts.push({ text: rest.slice(0, hit.idx), termIndex: null })
    parts.push({ text: terms[hit.i].word, termIndex: hit.i })
    rest = rest.slice(hit.idx + terms[hit.i].word.length)
  }

  const above = menuPos ? menuPos.y > 76 : true

  return (
    <div className="grid lg:grid-cols-12">
      <div ref={containerRef} className="relative border-b border-line p-4 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-6">
        <p className="text-[12px] leading-relaxed text-faint">{d.annotateHint}</p>
        <p className="mt-4 text-[15px] leading-[2] text-ink">
          {parts.map((part, i) =>
            part.termIndex === null ? (
              <span key={i}>{part.text}</span>
            ) : (
              <button
                key={i}
                ref={(node) => {
                  termRefs.current[part.termIndex as number] = node
                }}
                type="button"
                onClick={() => select(part.termIndex as number)}
                className={`underline decoration-dotted underline-offset-4 transition-colors ${
                  marked.has(part.termIndex)
                    ? 'bg-accent/20 text-ink'
                    : sel === part.termIndex
                      ? 'text-accent'
                      : 'hover:text-accent'
                }`}
              >
                {part.text}
              </button>
            ),
          )}
        </p>

        <AnimatePresence>
          {sel !== null && menuPos && (
            <motion.div
              initial={{ opacity: 0, y: above ? 6 : -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE }}
              style={{
                left: Math.max(0, Math.min(menuPos.x, 320)),
                top: above ? menuPos.y - 8 : menuPos.y + 30,
                transform: above ? 'translateY(-100%)' : undefined,
              }}
              className="absolute z-20 flex border border-line-strong bg-bg shadow-[0_10px_40px_rgba(0,0,0,0.35)]"
            >
              {[
                { key: 1 as const, label: d.btnUnderstand },
                { key: 2 as const, label: d.btnNote },
                { key: 3 as const, label: d.btnMark },
              ].map((action) => (
                <button
                  key={action.key}
                  type="button"
                  onClick={() => act(action.key)}
                  className="flex items-center gap-2 border-r border-line px-3 py-2 text-[12px] text-ink transition-colors last:border-r-0 hover:bg-panel"
                >
                  <span className="mono-label text-accent">{action.key}</span>
                  <span className="whitespace-nowrap">{action.label}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {composing && (
          <div className="mt-5 border border-line p-3">
            <span className="mono-label text-accent">
              {d.btnNote} · {composing.term}
            </span>
            <textarea
              value={composing.value}
              onChange={(e) => setComposing({ ...composing, value: e.target.value })}
              placeholder={d.notePlaceholder}
              rows={3}
              className="mt-2 w-full resize-none bg-transparent text-[13px] leading-relaxed text-ink outline-none placeholder:text-faint"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setComposing(null)}
                className="mono-label border border-line px-2.5 py-1 hover:border-line-strong hover:text-ink"
              >
                {t.ui.reset}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!composing.value.trim()) return
                  setEntries((prev) => [
                    { key: Date.now(), kind: 'note', term: composing.term, text: composing.value.trim() },
                    ...prev,
                  ])
                  setComposing(null)
                }}
                className="bg-accent px-3 py-1 text-[12px] font-medium text-accent-ink"
              >
                {d.saveNote}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 lg:col-span-5 lg:p-6">
        <div className="flex items-center justify-between">
          <span className="mono-label">{d.inlineExplainTag}</span>
          <button
            type="button"
            onClick={() => {
              setEntries([])
              setMarked(new Set())
              setSel(null)
              setComposing(null)
            }}
            className="mono-label border border-line px-2 py-1 transition-colors hover:border-line-strong hover:text-ink"
          >
            {d.clearAll}
          </button>
        </div>

        {entries.length === 0 ? (
          <p className="mt-4 text-[12px] leading-relaxed text-faint">{d.annotateHint}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {entries.map((entry) => (
              <motion.li
                key={entry.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="border-l-2 border-accent pl-3"
              >
                <span className="mono-label">
                  {entry.kind === 'explain' ? d.inlineExplainTag : d.inlineNoteTag} · {entry.term}
                </span>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{entry.text}</p>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function LabMode() {
  const { t } = useI18n()
  const d = t.docDemo
  const [fn, setFn] = useState<FnId>('inv')
  const [x, setX] = useState(1.25)
  const current = d.functions.find((f) => f.id === fn) ?? d.functions[0]
  const value = evalFn(fn, x)
  const path = useMemo(() => curvePath(fn), [fn])
  const clipped = value !== null && Math.abs(value) > 3.2

  return (
    <div className="grid lg:grid-cols-12">
      <div className="border-b border-line p-4 lg:col-span-8 lg:border-r lg:border-b-0">
        <div className="flex flex-wrap items-center gap-2">
          {d.functions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFn(item.id as FnId)}
              className={`border px-3 py-1.5 font-mono text-[12px] transition-colors ${
                fn === item.id ? 'border-accent text-ink' : 'border-line text-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
          <span className="mono-label ml-auto hidden normal-case sm:inline">{d.labFileTag}</span>
        </div>

        <svg viewBox="0 0 560 300" className="mt-4 h-auto w-full" role="img" aria-label={d.labTitle}>
          <defs>
            <pattern id="lab-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--accent)" strokeWidth="1" />
            </pattern>
          </defs>

          <rect x={40} y={4} width={480} height={192} fill="none" stroke="var(--line)" />
          <line x1={40} y1={100} x2={520} y2={100} stroke="var(--line-strong)" />
          <line x1={X(0)} y1={4} x2={X(0)} y2={196} stroke="var(--line-strong)" />

          {[-6, -4, -2, 0, 2, 4, 6].map((tick) => (
            <g key={tick}>
              <line x1={X(tick)} y1={236} x2={X(tick)} y2={244} stroke="var(--line-strong)" />
              <text x={X(tick)} y={258} textAnchor="middle" className="fill-faint font-mono text-[9px]">
                {tick}
              </text>
            </g>
          ))}
          <line x1={40} y1={240} x2={520} y2={240} stroke="var(--line-strong)" />

          {fn === 'sqrt' && <rect x={X(4)} y={232} width={X(6) - X(4)} height={16} fill="url(#lab-hatch)" opacity={0.7} />}
          {fn === 'ln' && <rect x={X(-1)} y={232} width={X(1) - X(-1)} height={16} fill="url(#lab-hatch)" opacity={0.7} />}
          {fn === 'inv' &&
            [-3, 3].map((hole) => (
              <g key={hole}>
                <line
                  x1={X(hole)}
                  y1={4}
                  x2={X(hole)}
                  y2={232}
                  stroke="var(--accent)"
                  strokeDasharray="2 4"
                  strokeOpacity={0.5}
                />
                <circle cx={X(hole)} cy={240} r={4} fill="var(--bg)" stroke="var(--accent)" />
              </g>
            ))}

          <path d={path} fill="none" stroke="var(--ink)" strokeWidth={1.5} />

          <line x1={X(x)} y1={4} x2={X(x)} y2={248} stroke="var(--accent)" strokeOpacity={0.6} />
          {value !== null && !clipped && <circle cx={X(x)} cy={Y(value)} r={3.5} fill="var(--accent)" />}
          {value === null && <circle cx={X(x)} cy={240} r={4} fill="var(--accent)" />}
        </svg>

        <p className="mono-label mt-2">{d.numberLine}</p>
      </div>

      <div className="p-4 lg:col-span-4">
        <p className="text-sm font-medium text-ink">{d.labTitle}</p>
        <p className="mt-2 text-[12px] leading-relaxed text-muted">{d.labSub}</p>

        <div className="mt-5 border-t border-line pt-4">
          <div className="flex items-center justify-between">
            <span className="mono-label">{d.xLabel}</span>
            <span className="font-mono text-[12px] text-ink">{x.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-6}
            max={6}
            step={0.05}
            value={x}
            aria-label={d.xLabel}
            onChange={(e) => setX(Number(e.target.value))}
            className="hairline-range mt-2"
          />
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <span className="mono-label">{d.fxLabel}</span>
          <p className="mt-1 font-mono text-2xl text-ink">
            {value === null ? '—' : clipped ? '→ ∞' : value.toFixed(3)}
          </p>
          <p className={`mt-2 text-[12px] ${value === null ? 'text-accent' : 'text-muted'}`}>
            {value === null ? d.outOfDomain : d.inDomain}
          </p>
        </div>

        <p className="mt-4 border-t border-line pt-4 font-mono text-[12px] text-muted">{current.rule}</p>
      </div>
    </div>
  )
}
