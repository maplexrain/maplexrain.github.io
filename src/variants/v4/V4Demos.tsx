import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../../i18n'
import { useDemoData } from '../../showcase/demoData'

type TabId = 'learn' | 'ask' | 'mask' | 'exam'

export function V4Demos() {
  const { locale } = useI18n()
  const [tab, setTab] = useState<TabId>('learn')

  const labels: { id: TabId; zh: string; en: string }[] = [
    { id: 'learn', zh: '点词', en: 'Learn' },
    { id: 'ask', zh: '批注', en: 'Note' },
    { id: 'mask', zh: '隐句', en: 'Veil' },
    { id: 'exam', zh: '寻句', en: 'Trace' },
  ]

  return (
    <div className="v4-manuscript px-6 py-12 sm:px-16 sm:py-20" data-testid="v4-manuscript" data-tab={tab}>
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-5" role="tablist">
        {labels.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            data-active={tab === item.id}
            onClick={() => setTab(item.id)}
            className="v4-tab-item"
          >
            {locale === 'zh' ? item.zh : item.en}
          </button>
        ))}
      </div>

      <div className="mt-14 min-h-[290px]" role="tabpanel">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {tab === 'learn' && <V4Learn />}
            {tab === 'ask' && <V4Ask />}
            {tab === 'mask' && <V4Mask />}
            {tab === 'exam' && <V4Exam />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function V4Learn() {
  const { locale } = useI18n()
  const d = useDemoData().learn
  const [read, setRead] = useState<string[]>([])
  const [active, setActive] = useState<'w1' | 'w2' | null>(null)
  const [again, setAgain] = useState(false)

  const onTerm = (k: 'w1' | 'w2') => {
    if (read.includes(k)) setAgain(true)
    else {
      setRead((r) => [...r, k])
      setAgain(false)
    }
    setActive(k)
  }

  return (
    <div>
      <p className="text-center text-xs" style={{ color: 'var(--v-ink-38)', letterSpacing: '0.28em' }}>
        {locale === 'zh' ? '词旁一点朱砂 · 点开即读' : 'A vermilion dot beside a word · click to read'}
      </p>
      <p className="mt-12 text-center text-[21px] leading-[2.5] tracking-[0.1em]" style={{ color: 'var(--v-ink)' }}>
        {d.tokens.map((tok, i) =>
          tok.term ? (
            <button
              key={i}
              type="button"
              className="v4-term"
              data-read={read.includes(tok.term)}
              data-active={active === tok.term}
              onClick={() => onTerm(tok.term!)}
            >
              {tok.text}
              <span className="v4-dot" />
            </button>
          ) : (
            <span key={i}>{tok.text}</span>
          ),
        )}
      </p>

      {active && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="mt-12" data-testid="v4-learn-note">
          <p className="v4-zhupi">
            <span className="v4-zhupi-tag">{locale === 'zh' ? '批' : 'Note'}</span>
            <strong className="font-medium">{d.notes[active].title}</strong>
            <span className="mx-3 opacity-50">——</span>
            {d.notes[active].body}
          </p>
          <p className="mt-4 text-right text-xs tracking-[0.2em]" style={{ color: 'var(--v-accent)', opacity: 0.75 }}>
            {again ? (locale === 'zh' ? '旧笔记已现 · 未曾重写' : 'Opened from your notes · not rewritten') : (locale === 'zh' ? '已收入你的知识册' : 'Added to your knowledge book')}
          </p>
        </motion.div>
      )}
    </div>
  )
}

function V4Ask() {
  const { locale } = useI18n()
  const d = useDemoData().ask
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'know' | 'note' | 'mark' | null>(null)

  return (
    <div>
      <p className="text-center text-xs" style={{ color: 'var(--v-ink-38)', letterSpacing: '0.28em' }}>
        {locale === 'zh' ? '遇不解处，轻点问一句' : 'When a phrase stops you, ask'}
      </p>
      <p className="mt-12 text-center text-[21px] leading-[2.5] tracking-[0.1em]" style={{ color: 'var(--v-ink)' }}>
        {d.tokens.map((tok, i) =>
          tok.id ? (
            <button
              key={i}
              type="button"
              className="v4-term"
              data-read={open}
              aria-label={d.opp.label}
              onClick={() => {
                setOpen(true)
                setMode(null)
              }}
            >
              {tok.text}
              <span className="v4-dot" />
            </button>
          ) : (
            <span key={i}>{tok.text}</span>
          ),
        )}
      </p>

      {open && (
        <div className="mt-10 flex justify-center gap-12">
          {(['know', 'note', 'mark'] as const).map((m, i) => {
            const labels = locale === 'zh' ? ['了解', '注解', '标记'] : [d.know, d.note, d.mark]
            return (
              <button
                key={m}
                type="button"
                className="v4-tab-item"
                style={{ paddingBottom: 16 }}
                data-active={mode === m}
                onClick={() => setMode(m)}
              >
                {labels[i]}
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-8" data-testid="v4-ask-panel">
        {mode === 'know' && (
          <p className="v4-zhupi">
            <span className="v4-zhupi-tag">注</span>
            {d.opp.explain}
          </p>
        )}
        {mode === 'note' && (
          <p className="text-center text-sm tracking-[0.2em]" style={{ color: 'var(--v-ink-60)' }}>
            {locale === 'zh' ? '写一句自己的话，留在页边。' : 'Write your own thought in the margin.'}
          </p>
        )}
        {mode === 'mark' && (
          <p className="text-center text-sm tracking-[0.2em]" style={{ color: 'var(--v-accent)' }}>
            {locale === 'zh' ? `已在「${d.opp.label}」处落一枚朱圈。` : `Marked “${d.opp.label}” in vermilion.`}
          </p>
        )}
      </div>
    </div>
  )
}

function V4Mask() {
  const { locale } = useI18n()
  const d = useDemoData().mask
  const [coverage, setCoverage] = useState(40)
  const [seed, setSeed] = useState(3)
  const [peek, setPeek] = useState<number[]>([])

  const hidden = useMemo(() => {
    const keys = d.tokens.map((tk, i) => (tk.key ? i : -1)).filter((i) => i >= 0)
    const count = Math.max(1, Math.min(keys.length, Math.round((keys.length * coverage) / 100)))
    const ranked = [...keys].sort(
      (a, b) => ((Math.imul(a + 7, 2143) ^ Math.imul(seed, 4993)) >>> 0) - ((Math.imul(b + 7, 2143) ^ Math.imul(seed, 4993)) >>> 0),
    )
    return new Set(ranked.slice(0, count))
  }, [d.tokens, coverage, seed])

  return (
    <div>
      <div className="flex items-center justify-center gap-10">
        <input
          type="range"
          min={20}
          max={80}
          value={coverage}
          aria-label={d.coverageLabel}
          onChange={(e) => setCoverage(Number(e.target.value))}
          className="w-28 accent-[#c83b2b]"
        />
        <button
          type="button"
          onClick={() => {
            setSeed((s) => s + 1)
            setPeek([])
          }}
          className="v4-nav-link"
          style={{ background: 'transparent', border: 0, cursor: 'pointer' }}
        >
          {d.shuffleLabel}
        </button>
      </div>

      <p className="mt-12 text-center text-[21px] leading-[2.6] tracking-[0.08em]" style={{ color: 'var(--v-ink)' }} data-testid="v4-mask-passage">
        {d.tokens.map((tok, i) =>
          hidden.has(i) ? (
            <button
              key={i}
              type="button"
              className="v4-veil"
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
      <p className="mt-8 text-center text-xs tracking-[0.26em]" style={{ color: 'var(--v-ink-38)' }}>
        {locale === 'zh' ? '记不清时，轻触纸面隐处' : 'Touch a covered word to reveal'}
      </p>
    </div>
  )
}

function V4Exam() {
  const { locale } = useI18n()
  const d = useDemoData().quiz
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle')

  return (
    <div>
      <p className="text-center text-xs" style={{ color: 'var(--v-ink-38)', letterSpacing: '0.28em' }}>
        {locale === 'zh' ? '凭记忆寻回那半句原文' : 'Find the missing half from memory'}
      </p>
      <p className="mt-10 text-center text-[19px] leading-[2.3] tracking-[0.08em]" style={{ color: 'var(--v-ink)' }}>
        {d.question}？
      </p>

      <p className="mt-10 text-center text-[21px] leading-[2.6] tracking-[0.08em]" style={{ color: 'var(--v-ink)' }}>
        {d.segments.map((seg, i) =>
          seg.id ? (
            <span key={i} className="relative inline-block mx-1">
              <button type="button" className="v4-ink-ans" onClick={() => setState(seg.id === 'answer' ? 'correct' : 'wrong')}>
                {seg.text}
              </button>
              {seg.id === 'answer' && state === 'correct' && (
                <svg viewBox="0 0 140 56" className="pointer-events-none absolute -top-2 -left-3 h-[calc(100%+16px)] w-[calc(100%+24px)]" aria-hidden="true">
                  <motion.path
                    d="M 20 28 C 20 6, 118 4, 126 26 C 132 48, 24 52, 18 30 C 14 12, 96 6, 122 22"
                    fill="none"
                    stroke="var(--v-accent)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.85, ease: 'easeInOut' }}
                  />
                </svg>
              )}
            </span>
          ) : (
            <span key={i}>{seg.text}</span>
          ),
        )}
      </p>

      <p
        data-testid="v4-exam-feedback"
        data-state={state}
        className="v4-zhupi mt-8 text-center text-sm"
        style={{ minHeight: 30 }}
      >
        {state === 'correct' ? d.correct : state === 'wrong' ? d.wrong : ''}
      </p>
    </div>
  )
}
