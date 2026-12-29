import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Eraser, FlaskConical, Highlighter, MessageSquarePlus, RotateCcw, Sparkles, StickyNote } from 'lucide-react'
import { useI18n } from '@/i18n'

interface MaskChunk {
  key: string
  text: string
  canMask: boolean
  masked: boolean
}

function chunkSeed(id: number, seed: number) {
  let h = (id * 374761393 + seed * 668265263) ^ 0x5bf03635
  h = (h ^ (h >>> 13)) * 1274126177
  return Math.abs(h ^ (h >>> 16)) % 100
}

function segmentWords(text: string, locale: string): string[] {
  try {
    const SegmenterCtor = Intl.Segmenter
    if (SegmenterCtor) {
      const seg = new SegmenterCtor(locale === 'zh' ? 'zh-CN' : 'en', { granularity: 'word' })
      return Array.from(seg.segment(text)).map((s) => s.segment)
    }
  } catch {
    // fallback below
  }
  return locale === 'zh' ? Array.from(text) : text.split(/(\s+)/)
}

function buildMemoryChunks(sentences: string[], locale: string, seed: number, coverage: number) {
  const out: MaskChunk[] = []
  let idx = 0
  let globalChunkIdx = 0

  for (const raw of sentences) {
    if (raw.startsWith('formula:')) {
      out.push({ key: `f-${idx++}`, text: raw.slice(8), canMask: false, masked: false })
      continue
    }
    const isToken = /^[A-Za-z0-9+\s]+$/.test(raw) && raw.trim().length <= 4
    if (isToken) {
      out.push({ key: `t-${idx++}`, text: raw, canMask: false, masked: false })
      continue
    }

    const words = segmentWords(raw, locale).filter((w) => w.trim().length > 0)
    const groupSize = locale === 'zh' ? 3 : 3
    let buf = ''
    let countInBuf = 0

    const flush = () => {
      if (!buf) return
      const text = buf
      const masked = chunkSeed(globalChunkIdx++, seed) < coverage
      out.push({ key: `c-${idx++}-${text.slice(0, 4)}`, text, canMask: true, masked })
      buf = ''
      countInBuf = 0
    }

    for (const w of words) {
      buf += w + (locale === 'zh' ? '' : ' ')
      countInBuf++
      if (countInBuf >= groupSize) flush()
    }
    // Merge trailing tiny fragment into previous mask chunk so masks stay 2–4 words
    if (buf.trim() && out.length > 0 && out[out.length - 1].canMask) {
      out[out.length - 1].text += (locale === 'zh' ? '' : ' ') + buf.trim()
    } else {
      flush()
    }
  }

  const maskable = out.filter((c) => c.canMask)
  return {
    chunks: out,
    total: maskable.length,
    maskedCount: maskable.filter((c) => c.masked).length,
  }
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

type FnId = 'inv' | 'sqrt' | 'ln'

const FN_CONFIG: Record<FnId, { fn: (x: number) => number; inDomain: (x: number) => boolean; ymin: number; ymax: number }> = {
  inv: {
    fn: (x) => 1 / (x * x - 9),
    inDomain: (x) => Math.abs(Math.abs(x) - 3) > 0.06,
    ymin: -5,
    ymax: 5,
  },
  sqrt: {
    fn: (x) => Math.sqrt(4 - x),
    inDomain: (x) => x <= 4.001,
    ymin: -0.5,
    ymax: 3.8,
  },
  ln: {
    fn: (x) => Math.log(x * x - 1),
    inDomain: (x) => Math.abs(x) > 1.001,
    ymin: -2.5,
    ymax: 2.8,
  },
}

export function DocLabDemo() {
  const { t, locale } = useI18n()
  const d = t.docDemo
  const [mode, setMode] = useState<'memory' | 'annotate' | 'lab'>('memory')

  // Memory mode
  const [coverage, setCoverage] = useState(40)
  const [seed, setSeed] = useState(1)
  const [peeked, setPeeked] = useState<Record<string, boolean>>({})
  const memoryData = useMemo(
    () => buildMemoryChunks(d.sentences, locale, seed, coverage),
    [d.sentences, locale, seed, coverage],
  )

  // Annotate
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null)
  const [explained, setExplained] = useState<Record<string, boolean>>({})
  const [highlighted, setHighlighted] = useState<Record<string, boolean>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [noteDraft, setNoteDraft] = useState('')
  const [noteFor, setNoteFor] = useState<string | null>(null)
  const annotateRef = useRef<HTMLDivElement>(null)

  const termWords = useMemo(() => d.terms.map((t) => t.word), [d.terms])
  const paragraphParts = useMemo(() => {
    const sorted = [...termWords].sort((a, b) => b.length - a.length)
    const re = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'g')
    return d.annotateParagraph.split(re)
  }, [d.annotateParagraph, termWords])

  const doUnderstand = (word: string) => {
    setSelectedTerm(word)
    setExplained((prev) => ({ ...prev, [word]: true }))
  }
  const doAnnotate = (word: string) => {
    setSelectedTerm(word)
    setNoteFor(word)
    setNoteDraft(notes[word] || '')
  }
  const doHighlight = (word: string) => {
    setSelectedTerm(word)
    setHighlighted((prev) => ({ ...prev, [word]: !prev[word] }))
  }

  useEffect(() => {
    if (mode !== 'annotate') return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (!annotateRef.current) return
      const rect = annotateRef.current.getBoundingClientRect()
      if (rect.bottom < 80 || rect.top > window.innerHeight - 80) return
      const word = selectedTerm || termWords[0]
      if (e.key === '1') {
        e.preventDefault()
        doUnderstand(word)
      } else if (e.key === '2') {
        e.preventDefault()
        doAnnotate(word)
      } else if (e.key === '3') {
        e.preventDefault()
        doHighlight(word)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedTerm, termWords, notes])

  // Super lab
  const [fnId, setFnId] = useState<FnId>('inv')
  const [xVal, setXVal] = useState(0)
  const fnMeta = d.functions.find((f) => f.id === fnId) || d.functions[0]

  // Build SVG curve path for current function
  const curvePath = useMemo(() => {
    const cfg = FN_CONFIG[fnId]
    const left = 28
    const width = 364
    const top = 16
    const height = 184
    const toX = (x: number) => left + ((x + 6) / 12) * width
    const toY = (y: number) => top + ((cfg.ymax - y) / (cfg.ymax - cfg.ymin)) * height
    let dAttr = ''
    let prevOk = false
    let prevX = 0
    let prevY = 0
    const steps = 480
    for (let i = 0; i <= steps; i++) {
      const x = -6 + (i / steps) * 12
      const ok = cfg.inDomain(x)
      const y = cfg.fn(x)
      const okPlot = ok && Number.isFinite(y) && y >= cfg.ymin - 1.5 && y <= cfg.ymax + 1.5
      if (!okPlot) {
        prevOk = false
        continue
      }
      if (prevOk && Math.abs(x - prevX) < 0.05 && Math.abs(y - prevY) < (cfg.ymax - cfg.ymin) * 0.6) {
        dAttr += ` L ${toX(x).toFixed(2)} ${toY(y).toFixed(2)}`
      } else {
        dAttr += ` M ${toX(x).toFixed(2)} ${toY(y).toFixed(2)}`
      }
      prevOk = true
      prevX = x
      prevY = y
    }
    return dAttr
  }, [fnId])

  const pxOf = (x: number) => 28 + ((x + 6) / 12) * 364
  const pyOf = (y: number) => {
    const cfg = FN_CONFIG[fnId]
    const c = Math.max(cfg.ymin, Math.min(cfg.ymax, y))
    return 16 + ((cfg.ymax - c) / (cfg.ymax - cfg.ymin)) * 184
  }

  const xInDomain = FN_CONFIG[fnId].inDomain(xVal)
  const fxVal = FN_CONFIG[fnId].fn(xVal)

  return (
    <div className="rounded-2xl border border-line bg-paper/90 p-4 sm:p-6">
      {/* Sub-mode tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex flex-wrap gap-2">
          {d.modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id as 'memory' | 'annotate' | 'lab')}
              className={`rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                mode === m.id
                  ? 'bg-ink text-paper shadow-sm'
                  : 'border border-line bg-elevated text-muted hover:text-ink'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-[10px] text-faint">doc-workbench · live rules</span>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'memory' ? (
          <motion.div
            key="memory"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="mt-6 grid gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-8 rounded-2xl border border-line bg-elevated p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[11px] font-mono text-seal">
                <span className="rounded bg-seal/10 px-2 py-0.5">memory mask</span>
              </div>
              <h4 className="mt-3 font-display text-2xl text-ink sm:text-3xl">{d.memoryTitle}</h4>
              <div className="mt-5 text-[15px] leading-[2.2] text-ink sm:text-[17px] sm:leading-[2.15]">
                {memoryData.chunks.map((c) => {
                  if (!c.canMask) {
                    return (
                      <span
                        key={c.key}
                        className="mx-0.5 inline-block rounded-md bg-sunken px-2 py-0.5 font-mono text-[0.88em] font-semibold text-seal"
                      >
                        {c.text}
                      </span>
                    )
                  }
                  if (!c.masked) return <span key={c.key}>{c.text}</span>
                  const isPeek = !!peeked[c.key]
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onMouseEnter={() => setPeeked((p) => ({ ...p, [c.key]: true }))}
                      onMouseLeave={() => setPeeked((p) => ({ ...p, [c.key]: false }))}
                      onClick={() => setPeeked((p) => ({ ...p, [c.key]: !p[c.key] }))}
                      className={`mx-0.5 inline-block rounded-md px-1.5 text-left align-baseline transition-colors duration-150 cursor-pointer ${
                        isPeek
                          ? 'bg-seal/12 text-seal ring-1 ring-seal/30'
                          : 'bg-ink/85 text-transparent hover:bg-seal/30 hover:text-seal'
                      }`}
                    >
                      {c.text}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col justify-between gap-5 rounded-2xl border border-line bg-elevated/70 p-5">
              <div>
                <p className="text-xs leading-relaxed text-muted">{d.memorySub}</p>
                <div className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <label htmlFor="mem-coverage" className="text-xs font-semibold text-ink">
                      {d.coverageLabel}
                    </label>
                    <span className="font-display text-3xl text-seal">{coverage}%</span>
                  </div>
                  <input
                    id="mem-coverage"
                    type="range"
                    min={10}
                    max={90}
                    step={5}
                    value={coverage}
                    onChange={(e) => setCoverage(Number(e.target.value))}
                    className="mt-3 w-full cursor-pointer accent-[var(--seal)]"
                  />
                  <div className="mt-4 rounded-xl bg-paper p-3 text-xs">
                    <span className="font-mono font-semibold text-ink">
                      {memoryData.maskedCount} / {memoryData.total}
                    </span>{' '}
                    <span className="text-muted">{d.maskedCount}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[11px] text-faint">
                  <Highlighter size={13} className="text-seal" />
                  {d.hoverReveal}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSeed((s) => s + 1)
                    setPeeked({})
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-xs text-muted hover:text-ink cursor-pointer"
                >
                  <RotateCcw size={12} />
                  {d.resetSeed}
                </button>
              </div>
            </div>
          </motion.div>
        ) : mode === 'annotate' ? (
          <motion.div
            key="annotate"
            ref={annotateRef}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="mt-6 space-y-4"
          >
            <p className="text-xs text-muted">{d.annotateHint}</p>

            <div className="rounded-2xl border border-line bg-elevated p-6 sm:p-8">
              <p className="text-[15px] leading-[2.05] text-ink sm:text-[16px]">
                {paragraphParts.map((part, i) => {
                  if (!termWords.includes(part)) return <span key={i}>{part}</span>
                  const isActive = selectedTerm === part
                  const isHl = !!highlighted[part]
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedTerm(isActive ? null : part)}
                      className={`mx-0.5 rounded px-1 font-medium transition-all cursor-pointer ${
                        isHl ? 'bg-ochre/20 text-ink' : 'text-seal underline decoration-dotted underline-offset-4'
                      } ${isActive ? 'ring-2 ring-seal/40 bg-seal/10' : ''}`}
                    >
                      {part}
                    </button>
                  )
                })}
              </p>
            </div>

            {/* Sticky action bar */}
            <div className="rounded-2xl border border-seal/25 bg-paper p-3 sm:p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-ink">
                  {selectedTerm ? (
                    <>
                      <span className="text-faint mr-2">选中：</span>
                      <span className="text-seal font-semibold">{selectedTerm}</span>
                    </>
                  ) : (
                    d.annotateHint
                  )}
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { k: '1', label: d.btnUnderstand, fn: doUnderstand, icon: Sparkles },
                    { k: '2', label: d.btnNote, fn: doAnnotate, icon: MessageSquarePlus },
                    { k: '3', label: d.btnMark, fn: doHighlight, icon: Highlighter },
                  ].map((item) => (
                    <button
                      key={item.k}
                      type="button"
                      onClick={() => item.fn(selectedTerm || termWords[0])}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-elevated px-3 py-2 text-xs font-medium text-ink hover:border-seal/50 hover:text-seal transition-colors cursor-pointer"
                    >
                      <kbd className="flex h-4 w-4 items-center justify-center rounded bg-sunken font-mono text-[10px] text-seal">
                        {item.k}
                      </kbd>
                      <item.icon size={12} className="hidden sm:inline" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {noteFor ? (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder={`${noteFor} · ${d.notePlaceholder}`}
                        className="flex-1 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink outline-none focus:border-seal"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setNotes((prev) => ({ ...prev, [noteFor]: noteDraft.trim() }))
                            setNoteFor(null)
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-seal px-4 py-2 text-xs font-medium text-seal-on cursor-pointer"
                        >
                          <Check size={12} />
                          {d.saveNote}
                        </button>
                        <button
                          type="button"
                          onClick={() => setNoteFor(null)}
                          className="rounded-xl border border-line px-3 py-2 text-xs text-muted cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Results stack */}
            <div className="space-y-2.5">
              {termWords.map((w) =>
                explained[w] ? (
                  <div key={`exp-${w}`} className="rounded-xl border-l-2 border-seal bg-elevated p-3.5 text-xs">
                    <div className="font-semibold text-seal">
                      {d.inlineExplainTag} · {w}
                    </div>
                    <p className="mt-1.5 leading-relaxed text-muted">{d.terms.find((t) => t.word === w)?.explain}</p>
                  </div>
                ) : null,
              )}
              {termWords.map((w) =>
                notes[w] ? (
                  <div key={`note-${w}`} className="flex items-start justify-between gap-3 rounded-xl border border-ochre/30 bg-ochre/8 p-3.5 text-xs">
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold text-ochre">
                        <StickyNote size={12} />
                        {d.inlineNoteTag} · {w}
                      </div>
                      <p className="mt-1 text-ink">{notes[w]}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotes((prev) => ({ ...prev, [w]: '' }))}
                      className="text-faint hover:text-ink cursor-pointer"
                      aria-label="remove"
                    >
                      <Eraser size={13} />
                    </button>
                  </div>
                ) : null,
              )}
            </div>

            {Object.keys(explained).some((k) => explained[k]) || Object.values(notes).some(Boolean) || Object.values(highlighted).some(Boolean) ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setExplained({})
                    setNotes({})
                    setHighlighted({})
                    setSelectedTerm(null)
                  }}
                  className="text-xs text-faint hover:text-seal cursor-pointer"
                >
                  {d.clearAll}
                </button>
              </div>
            ) : null}
          </motion.div>
        ) : (
          <motion.div
            key="lab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="mt-6 space-y-5"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h4 className="font-display text-2xl text-ink flex items-center gap-2">
                  <FlaskConical size={22} className="text-seal" />
                  {d.labTitle}
                </h4>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">{d.labSub}</p>
              </div>
              <code className="self-start rounded-md bg-sunken px-2 py-1 font-mono text-[10px] text-faint">{d.labFileTag}</code>
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8 rounded-2xl border border-line bg-elevated p-4 sm:p-5">
                <div className="flex flex-wrap gap-2">
                  {d.functions.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFnId(f.id as FnId)}
                      className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                        fnId === f.id ? 'bg-seal text-seal-on' : 'bg-sunken text-muted hover:text-ink'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <svg viewBox="0 0 420 262" className="mt-3 w-full">
                  <defs>
                    <pattern id="lab-hatch" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
                      <rect width="6" height="6" fill="var(--seal)" fillOpacity="0.08" />
                      <line x1="0" y1="0" x2="0" y2="6" stroke="var(--seal)" strokeWidth="2" strokeOpacity="0.55" />
                    </pattern>
                  </defs>

                  {/* Grid */}
                  {[-6, -4, -2, 0, 2, 4, 6].map((gx) => (
                    <line key={gx} x1={pxOf(gx)} y1={16} x2={pxOf(gx)} y2={200} stroke="var(--line)" strokeWidth="1" />
                  ))}
                  {Array.from({ length: 6 }, (_, i) => i).map((n) => {
                    const yVal = FN_CONFIG[fnId].ymin + ((FN_CONFIG[fnId].ymax - FN_CONFIG[fnId].ymin) / 5) * n
                    const py = pyOf(yVal)
                    return <line key={n} x1={28} y1={py} x2={392} y2={py} stroke="var(--line)" strokeWidth="1" />
                  })}

                  {/* Curve */}
                  <path d={curvePath} fill="none" stroke="var(--seal)" strokeWidth="2.5" strokeLinecap="round" />

                  {/* Current x guide & point */}
                  <line
                    x1={pxOf(xVal)}
                    y1={16}
                    x2={pxOf(xVal)}
                    y2={238}
                    stroke="var(--seal)"
                    strokeDasharray="3 3"
                    strokeOpacity="0.55"
                  />
                  {xInDomain ? (
                    <circle cx={pxOf(xVal)} cy={pyOf(fxVal)} r="5.5" fill="var(--seal)" stroke="var(--elevated)" strokeWidth="2" />
                  ) : null}

                  {/* Number line */}
                  <line x1={28} y1={232} x2={392} y2={232} stroke="var(--ink)" strokeWidth="1.5" />

                  {fnId === 'inv' ? (
                    <>
                      {[-3, 3].map((ex) => (
                        <circle key={ex} cx={pxOf(ex)} cy={232} r="4.5" fill="var(--elevated)" stroke="var(--seal)" strokeWidth="2" />
                      ))}
                    </>
                  ) : fnId === 'sqrt' ? (
                    <rect x={pxOf(4)} y={227} width={pxOf(6) - pxOf(4)} height="10" fill="url(#lab-hatch)" />
                  ) : (
                    <rect x={pxOf(-1)} y={227} width={pxOf(1) - pxOf(-1)} height="10" fill="url(#lab-hatch)" />
                  )}

                  {[-6, -4, -2, 0, 2, 4, 6].map((gx) => (
                    <text key={gx} x={pxOf(gx)} y={254} textAnchor="middle" fontSize="10" fill="var(--faint)" fontFamily="monospace">
                      {gx}
                    </text>
                  ))}
                </svg>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-4 rounded-2xl border border-line bg-elevated/70 p-5">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{d.xLabel}</span>
                    <span className="font-mono text-lg font-semibold text-seal">{xVal.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={-6}
                    max={6}
                    step={0.1}
                    value={xVal}
                    onChange={(e) => setXVal(Number(e.target.value))}
                    aria-label={d.xLabel}
                    className="mt-2 w-full cursor-pointer accent-[var(--seal)]"
                  />
                </div>

                <div className="rounded-xl border border-line bg-paper p-4">
                  <div className="text-xs text-muted">{d.fxLabel}</div>
                  <div className="mt-1 font-mono text-3xl font-semibold text-ink">
                    {xInDomain ? fxVal.toFixed(3) : '—'}
                  </div>
                  <div
                    className={`mt-3 rounded-lg px-2.5 py-2 text-[11px] font-medium ${
                      xInDomain ? 'bg-moss/12 text-moss' : 'bg-seal/12 text-seal'
                    }`}
                  >
                    {xInDomain ? d.inDomain : d.outOfDomain}
                  </div>
                </div>

                <div className="rounded-xl bg-sunken/60 p-3 text-xs font-medium text-ink">{fnMeta.rule}</div>
                <p className="text-[11px] text-faint">{d.numberLine}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
