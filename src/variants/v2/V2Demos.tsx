import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Highlighter, PenLine, RotateCcw, Sparkles } from 'lucide-react'
import { useVariantText } from '../../showcase/copy'
import { useDemoData } from '../../showcase/demoData'
import { useI18n } from '../../i18n'

type TabId = 'learn' | 'ask' | 'mask' | 'exam'

const GLOWS: Record<TabId, string> = {
  learn: 'rgba(255, 92, 57, 0.30)',
  ask: 'rgba(255, 179, 64, 0.26)',
  mask: 'rgba(167, 123, 255, 0.30)',
  exam: 'rgba(76, 201, 240, 0.26)',
}

export function V2Demos() {
  const t = useVariantText(2)
  const [tab, setTab] = useState<TabId>('learn')
  const tabs: { id: TabId; label: string }[] = [
    { id: 'learn', label: t.play.tabs.learn },
    { id: 'ask', label: t.play.tabs.ask },
    { id: 'mask', label: t.play.tabs.mask },
    { id: 'exam', label: t.play.tabs.exam },
  ]

  return (
    <div className="v2-glass relative overflow-hidden px-5 py-8 sm:px-12 sm:py-12" data-testid="v2-lab" data-tab={tab}>
      {(Object.keys(GLOWS) as TabId[]).map((k) => (
        <div
          key={k}
          className="v2-lab-glow"
          style={{
            opacity: tab === k ? 1 : 0,
            background: `radial-gradient(ellipse 80% 65% at 50% 0%, ${GLOWS[k]} 0%, transparent 70%)`,
          }}
        />
      ))}

      <div className="relative z-10">
        <div className="flex justify-center">
          <div className="v2-pill inline-flex flex-wrap justify-center gap-1 p-1.5" role="tablist" aria-label={t.play.title}>
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                data-active={tab === item.id}
                onClick={() => setTab(item.id)}
                className="v2-tab-pill"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 min-h-[330px]" role="tabpanel">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {tab === 'learn' && <LearnOrb />}
              {tab === 'ask' && <AskOrb />}
              {tab === 'mask' && <MaskOrb />}
              {tab === 'exam' && <ExamOrb />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

function LearnOrb() {
  const t = useVariantText(2)
  const { locale } = useI18n()
  const d = useDemoData().learn
  const [learned, setLearned] = useState<string[]>([])
  const [active, setActive] = useState<'w1' | 'w2' | null>(null)
  const [again, setAgain] = useState(false)

  const click = (k: 'w1' | 'w2') => {
    setActive(k)
    if (learned.includes(k)) setAgain(true)
    else {
      setLearned((p) => [...p, k])
      setAgain(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-center text-xs tracking-wide text-[var(--v-muted)]">{t.play.hintLearn}</p>
      <h4 className="mt-4 text-center text-xl font-semibold text-[var(--v-ink)] sm:text-2xl">{d.lessonTitle}</h4>
      <p className="mt-6 text-center text-[19px] leading-[2.1] text-[var(--v-ink)]">
        {d.tokens.map((tok, i) =>
          tok.term ? (
            <button key={i} type="button" className="v2-term" data-on={active === tok.term} onClick={() => click(tok.term!)}>
              {tok.text}
            </button>
          ) : (
            <span key={i}>{tok.text}</span>
          ),
        )}
      </p>

      {active && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mt-7 max-w-xl rounded-[24px] p-6 text-center"
          style={{ background: 'var(--v-glass-solid)', boxShadow: 'var(--v-glass-hi)' }}
          data-testid="v2-learn-card"
        >
          <p className="text-xs font-semibold text-[var(--v-accent)]">
            {again
              ? locale === 'zh' ? '✦ 已点亮过 · 直接打开原笔记，不重写' : '✦ Already in your map · opened the existing note'
              : locale === 'zh' ? '✦ 新知识已收进你的星图' : '✦ New knowledge added to your map'}
          </p>
          <p className="mt-2 text-lg font-semibold text-[var(--v-ink)]">{d.notes[active].title}</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--v-muted)]">{d.notes[active].body}</p>
        </motion.div>
      )}
    </div>
  )
}

function AskOrb() {
  const t = useVariantText(2)
  const d = useDemoData().ask
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'know' | 'note' | 'mark' | null>(null)

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-center text-xs text-[var(--v-muted)]">{t.play.hintAsk}</p>
      <p className="mt-6 text-center text-[20px] leading-[2.1] text-[var(--v-ink)]">
        {d.tokens.map((tok, i) =>
          tok.id ? (
            <button
              key={i}
              type="button"
              className="v2-term"
              aria-label={d.opp.label}
              data-on={open}
              onClick={() => {
                setOpen(true)
                setMode(null)
              }}
            >
              {tok.text}
            </button>
          ) : (
            <span key={i}>{tok.text}</span>
          ),
        )}
      </p>

      {open && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className="v2-glass-chip" aria-pressed={mode === 'know'} onClick={() => setMode('know')}>
            <Sparkles size={14} /> {d.know}
          </button>
          <button type="button" className="v2-glass-chip" aria-pressed={mode === 'note'} onClick={() => setMode('note')}>
            <PenLine size={14} /> {d.note}
          </button>
          <button type="button" className="v2-glass-chip" aria-pressed={mode === 'mark'} onClick={() => setMode('mark')}>
            <Highlighter size={14} /> {d.mark}
          </button>
        </div>
      )}

      <div className="mt-6" data-testid="v2-ask-panel">
        {mode === 'know' && (
          <div className="mx-auto max-w-xl rounded-[24px] p-6 text-center" style={{ background: 'var(--v-glass-solid)' }}>
            <p className="text-xs font-semibold text-[#ffb340]">{d.knowTag}</p>
            <p className="mt-2 text-[15.5px] leading-relaxed text-[var(--v-ink)]">{d.opp.explain}</p>
          </div>
        )}
        {mode === 'note' && (
          <p className="text-center text-sm text-[var(--v-muted)]">在原文旁写下自己的话，下次打开还在这里。</p>
        )}
        {mode === 'mark' && (
          <p className="text-center text-sm text-[var(--v-muted)]">
            <mark className="rounded-md px-2 py-0.5" style={{ background: 'rgba(255,179,64,0.28)', color: 'var(--v-ink)' }}>
              {d.opp.label}
            </mark>{' '}
            已标亮。
          </p>
        )}
      </div>
    </div>
  )
}

function MaskOrb() {
  const d = useDemoData().mask
  const [coverage, setCoverage] = useState(45)
  const [seed, setSeed] = useState(2)
  const [peek, setPeek] = useState<number[]>([])

  const hidden = useMemo(() => {
    const keys = d.tokens.map((tk, i) => (tk.key ? i : -1)).filter((i) => i >= 0)
    const count = Math.max(1, Math.min(keys.length, Math.round((keys.length * coverage) / 100)))
    const ranked = [...keys].sort(
      (a, b) => ((Math.imul(a + 5, 3571) ^ Math.imul(seed, 8191)) >>> 0) - ((Math.imul(b + 5, 3571) ^ Math.imul(seed, 8191)) >>> 0),
    )
    return new Set(ranked.slice(0, count))
  }, [d.tokens, coverage, seed])

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-center gap-6">
        <label className="flex items-center gap-3 text-xs text-[var(--v-muted)]">
          {d.coverageLabel}
          <input
            type="range"
            min={20}
            max={80}
            value={coverage}
            aria-label={d.coverageLabel}
            onChange={(e) => setCoverage(Number(e.target.value))}
            className="w-32 accent-[#a77bff]"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setSeed((s) => s + 1)
            setPeek([])
          }}
          className="v2-glass-chip"
        >
          <RotateCcw size={13} /> {d.shuffleLabel}
        </button>
      </div>

      <p className="mt-8 text-center text-[20px] leading-[2.2] text-[var(--v-ink)]" data-testid="v2-mask-passage">
        {d.tokens.map((tok, i) =>
          hidden.has(i) ? (
            <button
              key={i}
              type="button"
              className="v2-veil"
              data-peek={peek.includes(i)}
              aria-label={tok.text}
              onClick={() => setPeek((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
            >
              {tok.text}
            </button>
          ) : (
            <span key={i}>{tok.text}</span>
          ),
        )}
      </p>
      <p className="mt-4 text-center text-xs text-[var(--v-faint)]">{d.peekHint}</p>
    </div>
  )
}

function ExamOrb() {
  const d = useDemoData().quiz
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle')

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-[24px] p-6 text-center" style={{ background: 'var(--v-glass-solid)' }}>
        <p className="text-lg font-medium text-[var(--v-ink)] sm:text-xl">
          {d.question}{' '}
          <span className={`inline-block min-w-[104px] border-b-2 ${state === 'correct' ? 'border-[#4cc9f0] text-[#4cc9f0]' : 'border-[#4cc9f0]/50'}`}>
            {state === 'correct' ? '腺苷受体' : '？'}
          </span>
        </p>
      </div>

      <p className="mt-6 text-center text-[16px] leading-[2.1] text-[var(--v-ink)]">
        {d.segments.map((seg, i) =>
          seg.id ? (
            <button
              key={i}
              type="button"
              className="v2-term"
              style={{ background: state === 'correct' && seg.id === 'answer' ? 'rgba(76,201,240,0.25)' : undefined, color: state === 'correct' && seg.id === 'answer' ? '#4cc9f0' : undefined }}
              onClick={() => setState(seg.id === 'answer' ? 'correct' : 'wrong')}
            >
              {seg.text}
            </button>
          ) : (
            <span key={i}>{seg.text}</span>
          ),
        )}
      </p>

      <p
        data-testid="v2-exam-feedback"
        data-state={state}
        className={`mt-5 text-center text-sm font-medium ${state === 'correct' ? 'text-[#4cc9f0]' : 'text-[#ff8a6b]'}`}
      >
        {state === 'correct' ? d.correct : state === 'wrong' ? d.wrong : ' '}
      </p>
    </div>
  )
}
