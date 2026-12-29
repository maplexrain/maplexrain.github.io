import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, RotateCcw } from 'lucide-react'
import { useVariantText } from '../../showcase/copy'
import { useDemoData } from '../../showcase/demoData'
import { useI18n } from '../../i18n'

type TabId = 'learn' | 'ask' | 'mask' | 'exam'

export function V1Demos() {
  const t = useVariantText(1)
  const [tab, setTab] = useState<TabId>('learn')
  const tabs: { id: TabId; label: string }[] = [
    { id: 'learn', label: t.play.tabs.learn },
    { id: 'ask', label: t.play.tabs.ask },
    { id: 'mask', label: t.play.tabs.mask },
    { id: 'exam', label: t.play.tabs.exam },
  ]

  return (
    <div>
      <div className="flex flex-wrap" role="tablist" aria-label={t.play.title}>
        {tabs.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            data-active={tab === item.id}
            onClick={() => setTab(item.id)}
            className="v1-tab"
          >
            <span className="mr-2 text-xs font-mono opacity-60">0{i + 1}</span>
            {item.label}
          </button>
        ))}
      </div>

      <div className="v1-masthead-box mt-4 px-6 py-10 sm:px-12 sm:py-14 min-h-[360px]" role="tabpanel">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {tab === 'learn' && <LearnSpread />}
            {tab === 'ask' && <AskSpread />}
            {tab === 'mask' && <MaskSpread />}
            {tab === 'exam' && <ExamSpread />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function LearnSpread() {
  const t = useVariantText(1)
  const { locale } = useI18n()
  const d = useDemoData().learn
  const [learned, setLearned] = useState<string[]>([])
  const [active, setActive] = useState<'w1' | 'w2' | null>(null)
  const [again, setAgain] = useState(false)

  const clickTerm = (term: 'w1' | 'w2') => {
    if (learned.includes(term)) {
      setAgain(true)
      setActive(term)
    } else {
      setLearned((p) => [...p, term])
      setAgain(false)
      setActive(term)
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--v-accent)] uppercase">{t.play.hintLearn}</p>
        <h4 className="v1-serif mt-4 text-2xl font-medium text-[var(--v-ink)] sm:text-[28px]">{d.lessonTitle}</h4>
        <p className="mt-5 text-[19px] leading-[2.05] text-[var(--v-ink)] sm:text-[21px]">
          {d.tokens.map((tok, i) =>
            tok.term ? (
              <button
                key={i}
                type="button"
                className="v1-term"
                data-on={active === tok.term}
                onClick={() => clickTerm(tok.term!)}
              >
                {tok.text}
              </button>
            ) : (
              <span key={i}>{tok.text}</span>
            ),
          )}
        </p>
      </div>

      <div className="lg:col-span-5 lg:pt-8">
        <div className="text-[11px] font-bold tracking-[0.2em] text-[var(--v-faint)] uppercase">{locale === 'zh' ? 'Margin note · 页边注' : 'Margin note'}</div>
        <div className="mt-4" data-testid="v1-learn-note">
          {active ? (
            <div className="v1-margin-note">
              <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider">
                <span className="text-[var(--v-accent)]">
                  {again ? (locale === 'zh' ? '已存于知识网 · 未重写' : 'Saved in your web · not rewritten') : (locale === 'zh' ? '首次写入知识网' : 'Newly added to your web')}
                </span>
                <span className="text-[var(--v-muted)]">{again ? d.againTag : d.newTag}</span>
              </div>
              <p className="v1-serif mt-2 text-xl font-medium text-[var(--v-ink)]">{d.notes[active].title}</p>
              <p className="mt-2.5 text-[15px] leading-[1.9] text-[var(--v-muted)]">{d.notes[active].body}</p>
            </div>
          ) : (
            <p className="v1-serif text-lg leading-relaxed text-[var(--v-faint)] italic">
              {t.hero.titleA} {t.hero.titleB}
            </p>
          )}
        </div>
        {active && (
          <p className="mt-4 text-xs leading-relaxed text-[var(--v-muted)]">{again ? d.againTag : d.newTag}</p>
        )}
      </div>
    </div>
  )
}

function AskSpread() {
  const t = useVariantText(1)
  const d = useDemoData().ask
  const [picked, setPicked] = useState(false)
  const [mode, setMode] = useState<'know' | 'note' | 'mark' | null>(null)
  const [noteText, setNoteText] = useState('')

  return (
    <div>
      <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--v-accent)] uppercase">{t.play.hintAsk}</p>
      <p className="mt-6 max-w-3xl text-[21px] leading-[2] text-[var(--v-ink)]">
        {d.tokens.map((tok, i) =>
          tok.id ? (
            <button
              key={i}
              type="button"
              onClick={() => setPicked(true)}
              className="v1-term"
              data-on={picked}
              aria-label={d.opp.label}
            >
              {tok.text}
            </button>
          ) : (
            <span key={i}>{tok.text}</span>
          ),
        )}
      </p>

      {picked && (
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" className="v1-chip" onClick={() => setMode('know')}>
            1 · {d.know}
          </button>
          <button type="button" className="v1-chip" onClick={() => setMode('note')}>
            2 · {d.note}
          </button>
          <button
            type="button"
            className="v1-chip"
            aria-pressed={mode === 'mark'}
            onClick={() => setMode(mode === 'mark' ? 'know' : 'mark')}
          >
            3 · {d.mark}
          </button>
        </div>
      )}

      <div className="mt-6 min-h-[80px]" data-testid="v1-ask-panel">
        {mode === 'know' && (
          <div className="v1-margin-note max-w-2xl">
            <span className="text-xs font-bold text-[var(--v-accent)]">
              {d.knowTag} — {d.opp.label}
            </span>
            <p className="mt-2 text-[16px] leading-[1.9] text-[var(--v-ink)]">{d.opp.explain}</p>
          </div>
        )}
        {mode === 'mark' && (
          <p className="text-sm text-[var(--v-muted)]">
            <mark style={{ background: 'rgba(230, 180, 60, 0.32)', color: 'var(--v-ink)' }} className="px-1.5 py-0.5">
              {d.opp.label}
            </mark>{' '}
            已用暖黄色高亮标记在讲义里。
          </p>
        )}
        {mode === 'note' && (
          <form
            className="flex max-w-xl gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              setMode('know')
              setNoteText(noteText || '我的批注：这里要记住放弃的那部分价值。')
            }}
          >
            <input
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder={d.opp.label}
              className="flex-1 bg-transparent border-b border-[var(--v-ink)] px-1 py-2 text-sm outline-none"
            />
            <button type="submit" className="v1-chip">
              {d.save}
            </button>
          </form>
        )}
        {noteText && mode === 'know' && null}
      </div>
    </div>
  )
}

function MaskSpread() {
  const d = useDemoData().mask
  const [coverage, setCoverage] = useState(42)
  const [seed, setSeed] = useState(3)
  const [pinned, setPinned] = useState<number[]>([])

  const hidden = useMemo(() => {
    const keys = d.tokens.map((tk, i) => (tk.key ? i : -1)).filter((i) => i >= 0)
    const count = Math.max(1, Math.min(keys.length, Math.round((keys.length * coverage) / 100)))
    const ranked = [...keys].sort((a, b) => {
      const ha = (Math.imul(a + 13, 7919) ^ Math.imul(seed + 7, 104729)) >>> 0
      const hb = (Math.imul(b + 13, 7919) ^ Math.imul(seed + 7, 104729)) >>> 0
      return ha - hb
    })
    return new Set(ranked.slice(0, count))
  }, [d.tokens, coverage, seed])

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <label className="flex items-center gap-4 text-sm font-medium">
          <span>{d.coverageLabel}</span>
          <input
            type="range"
            min={15}
            max={85}
            value={coverage}
            aria-label={d.coverageLabel}
            onChange={(e) => setCoverage(Number(e.target.value))}
            className="w-40 accent-[var(--v-accent)]"
          />
          <span className="font-mono text-xs text-[var(--v-accent)]">{coverage}%</span>
        </label>
        <button
          type="button"
          onClick={() => {
            setSeed((s) => s + 1)
            setPinned([])
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--v-accent)] underline underline-offset-4 cursor-pointer"
        >
          <RotateCcw size={14} />
          {d.shuffleLabel}
        </button>
      </div>

      <p className="v1-serif mt-8 max-w-4xl text-[22px] leading-[2.15] text-[var(--v-ink)]" data-testid="v1-mask-passage">
        {d.tokens.map((tok, i) =>
          hidden.has(i) ? (
            <button
              key={i}
              type="button"
              className="v1-redact"
              data-peek={pinned.includes(i)}
              onClick={() => setPinned((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
            >
              {tok.text}
            </button>
          ) : (
            <span key={i}>{tok.text}</span>
          ),
        )}
      </p>
      <p className="mt-5 text-xs text-[var(--v-faint)]">{d.peekHint}</p>
    </div>
  )
}

function ExamSpread() {
  const d = useDemoData().quiz
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [answer, setAnswer] = useState('')

  return (
    <div>
      <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--v-accent)] uppercase">{d.hint}</p>
      <p className="v1-serif mt-5 text-[23px] leading-[1.8] font-medium text-[var(--v-ink)]">
        {d.question}{' '}
        <span
          className={`inline-block min-w-[110px] border-b-2 px-2 text-center ${
            state === 'correct' ? 'border-green-600 text-green-600' : 'border-[var(--v-accent)] text-[var(--v-accent)]'
          }`}
        >
          {state === 'correct' ? answer : '＿＿＿'}
        </span>
      </p>

      <div className="mt-8 border-t border-[var(--v-rule)] pt-6">
        <p className="text-xs tracking-wider text-[var(--v-faint)]">{d.sourceTitle}</p>
        <p className="mt-3 max-w-3xl text-[17px] leading-[2.1] text-[var(--v-ink)]">
          {d.segments.map((seg, i) =>
            seg.id ? (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (seg.id === 'answer') {
                    setState('correct')
                    setAnswer(seg.text)
                  } else {
                    setState('wrong')
                  }
                }}
                className="v1-term font-normal"
              >
                {seg.text}
              </button>
            ) : (
              <span key={i}>{seg.text}</span>
            ),
          )}
        </p>
      </div>

      <div className="mt-6 min-h-[28px]">
        {state !== 'idle' && (
          <p
            data-testid="v1-exam-feedback"
            data-state={state}
            className={`flex items-center gap-2 text-sm font-semibold ${
              state === 'correct' ? 'text-green-600' : 'text-[var(--v-accent)]'
            }`}
          >
            {state === 'correct' && <Check size={16} />}
            {state === 'correct' ? d.correct : d.wrong}
          </p>
        )}
      </div>

      {state === 'correct' && (
        <button type="button" onClick={() => setState('idle')} className="mt-3 v1-chip">
          {d.retry}
        </button>
      )}
      <p className="mt-8 max-w-3xl text-xs leading-relaxed text-[var(--v-muted)]">{d.closedNote}</p>
    </div>
  )
}
