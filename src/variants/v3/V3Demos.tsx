import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, RefreshCw, Sparkles, X } from 'lucide-react'
import { useVariantText } from '../../showcase/copy'
import { useDemoData } from '../../showcase/demoData'
import { useI18n } from '../../i18n'

type TabId = 'learn' | 'ask' | 'mask' | 'exam'

const CONFETTI_COLORS = ['#e8442e', '#ffc800', '#1cb0f6', '#58cc02', '#a560e8']

function Confetti({ burst }: { burst: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        id: `${burst}-${i}`,
        left: 26 + ((i * 37) % 48),
        dx: ((i * 71) % 380) - 190,
        rise: -70 - ((i * 43) % 110),
        rot: ((i * 53) % 560) - 280,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        shape: i % 3,
        w: 10 + (i % 3) * 2,
      })),
    [burst],
  )
  if (!burst) return null
  return (
    <div className="pointer-events-none absolute top-[92px] left-0 z-30 h-0 w-full" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="v3-confetti-piece"
          style={
            {
              left: `${p.left}%`,
              width: p.shape === 2 ? p.w + 6 : p.w,
              height: p.shape === 0 ? p.w : p.shape === 2 ? 6 : p.w - 2,
              borderRadius: p.shape === 0 ? 999 : p.shape === 2 ? 99 : 2,
              background: p.color,
              '--dx': `${p.dx}px`,
              '--rise': `${p.rise}px`,
              '--rot': `${p.rot}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}

export function V3Demos() {
  const t = useVariantText(3)
  const [tab, setTab] = useState<TabId>('learn')
  const tabs: { id: TabId; label: string }[] = [
    { id: 'learn', label: t.play.tabs.learn },
    { id: 'ask', label: t.play.tabs.ask },
    { id: 'mask', label: t.play.tabs.mask },
    { id: 'exam', label: t.play.tabs.exam },
  ]

  return (
    <div className="v3-play-box relative p-5 sm:p-10" data-testid="v3-play" data-tab={tab}>
      <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            data-active={tab === item.id}
            onClick={() => setTab(item.id)}
            className="v3-tab-btn"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-2xl rounded-[26px] p-6 sm:p-9" style={{ background: 'var(--v-bg)' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {tab === 'learn' && <LearnGame />}
            {tab === 'ask' && <AskGame />}
            {tab === 'mask' && <MaskGame />}
            {tab === 'exam' && <QuizGame />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function LearnGame() {
  const d = useDemoData().learn
  const [picked, setPicked] = useState<'w1' | 'w2' | null>(null)
  const [seen, setSeen] = useState<string[]>([])

  const onPick = (k: 'w1' | 'w2') => {
    setPicked(k)
    if (!seen.includes(k)) setSeen((s) => [...s, k])
  }

  return (
    <div>
      <p className="text-center text-xs font-bold text-[var(--v-muted)]">点下面发光的词试试</p>
      <h4 className="mt-4 text-center text-xl font-black text-[var(--v-ink)] sm:text-2xl">{d.lessonTitle}</h4>
      <p className="mt-6 text-center text-[18px] leading-[2.2] font-semibold text-[var(--v-ink)]">
        {d.tokens.map((tok, i) =>
          tok.term ? (
            <button key={i} type="button" className="v3-word-tile" data-on={picked === tok.term} onClick={() => onPick(tok.term!)}>
              {tok.text}
            </button>
          ) : (
            <span key={i}>{tok.text}</span>
          ),
        )}
      </p>

      {picked && (
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="mt-7 rounded-[20px] bg-[#fff6e5] p-5 sm:p-6"
          style={{ background: 'var(--v-cream)' }}
        >
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#e8442e]">
            <Sparkles size={15} />
            {seen.length > 1 && picked && seen[0] !== picked ? '已经学过啦 · 直接翻开以前的笔记' : '新技能点亮！已收进你的知识地图'}
          </div>
          <p className="mt-2 text-lg font-black text-[var(--v-ink)]">{d.notes[picked].title}</p>
          <p className="mt-2 text-sm leading-relaxed font-medium text-[var(--v-muted)]">{d.notes[picked].body}</p>
        </motion.div>
      )}
    </div>
  )
}

function AskGame() {
  const d = useDemoData().ask
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'know' | 'note' | 'mark' | null>(null)

  return (
    <div>
      <p className="text-center text-xs font-bold text-[var(--v-muted)]">选一个词，挑一种方式弄懂它</p>
      <p className="mt-6 text-center text-[19px] leading-[2.2] font-semibold text-[var(--v-ink)]">
        {d.tokens.map((tok, i) =>
          tok.id ? (
            <button
              key={i}
              type="button"
              className="v3-word-tile"
              data-on={open}
              aria-label={d.opp.label}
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
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" className="v3-mini-btn" data-active={mode === 'know'} onClick={() => setMode('know')}>
            {d.know}
          </button>
          <button type="button" className="v3-mini-btn" data-active={mode === 'note'} onClick={() => setMode('note')}>
            {d.note}
          </button>
          <button type="button" className="v3-mini-btn" data-active={mode === 'mark'} onClick={() => setMode('mark')}>
            {d.mark}
          </button>
        </div>
      )}

      <div className="mt-6" data-testid="v3-ask-panel">
        {mode === 'know' && (
          <div className="rounded-[18px] bg-[#e7f6ff] p-5 text-sm leading-relaxed font-semibold text-[#1274a8]" style={{ background: 'rgba(28,176,246,0.13)', color: 'var(--v-ink)' }}>
            <span className="mr-2 font-black text-[#1cb0f6]">{d.knowTag}</span>
            {d.opp.explain}
          </div>
        )}
        {mode === 'note' && <p className="text-center text-sm font-semibold text-[var(--v-muted)]">写下你的话，它会一直住在笔记旁边。</p>}
        {mode === 'mark' && (
          <p className="text-center text-sm font-semibold text-[var(--v-muted)]">
            已标亮「<span className="rounded-md bg-[#fff0b3] px-1.5 py-0.5 font-black text-[#8a6100]">{d.opp.label}</span>」
          </p>
        )}
      </div>
    </div>
  )
}

function MaskGame() {
  const d = useDemoData().mask
  const [coverage, setCoverage] = useState(40)
  const [seed, setSeed] = useState(1)
  const [peek, setPeek] = useState<number[]>([])

  const hidden = useMemo(() => {
    const keys = d.tokens.map((tk, i) => (tk.key ? i : -1)).filter((i) => i >= 0)
    const count = Math.max(1, Math.min(keys.length, Math.round((keys.length * coverage) / 100)))
    const ranked = [...keys].sort(
      (a, b) => ((Math.imul(a + 3, 1237) ^ Math.imul(seed, 5393)) >>> 0) - ((Math.imul(b + 3, 1237) ^ Math.imul(seed, 5393)) >>> 0),
    )
    return new Set(ranked.slice(0, count))
  }, [d.tokens, coverage, seed])

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-5">
        <label className="flex items-center gap-3 text-xs font-extrabold text-[var(--v-muted)]">
          {d.coverageLabel}
          <input
            type="range"
            min={20}
            max={80}
            value={coverage}
            aria-label={d.coverageLabel}
            onChange={(e) => setCoverage(Number(e.target.value))}
            className="w-28 accent-[#e8442e]"
          />
        </label>
        <button
          type="button"
          className="v3-mini-btn inline-flex items-center gap-1.5"
          onClick={() => {
            setSeed((s) => s + 1)
            setPeek([])
          }}
        >
          <RefreshCw size={13} /> {d.shuffleLabel}
        </button>
      </div>

      <p className="mt-8 text-center text-[19px] leading-[2.3] font-semibold text-[var(--v-ink)]" data-testid="v3-mask-passage">
        {d.tokens.map((tok, i) =>
          hidden.has(i) ? (
            <button
              key={i}
              type="button"
              className="v3-mask"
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
      <p className="mt-4 text-center text-xs font-bold text-[var(--v-faint)]">{d.peekHint}</p>
    </div>
  )
}

function QuizGame() {
  const d = useDemoData().quiz
  const { locale } = useI18n()
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [burst, setBurst] = useState(0)

  const options = useMemo(() => {
    const ans = d.segments.find((s) => s.id === 'answer')?.text ?? '腺苷受体'
    const ds = d.segments.filter((s) => s.id === 'd1' || s.id === 'd2' || s.id === 'd3').map((s) => s.text)
    return [ds[0], ans, ds[1]]
  }, [d.segments])
  const answerText = d.segments.find((s) => s.id === 'answer')?.text ?? '腺苷受体'

  return (
    <div className="relative">
      <Confetti burst={burst} />
      <p className="text-center text-xs font-extrabold text-[#1cb0f6]">闯关小测 · 不许偷看原文</p>
      <h4 className="mt-3 text-center text-xl font-black leading-relaxed text-[var(--v-ink)] sm:text-2xl">
        {d.question} <span className="text-[#e8442e]">？</span>
      </h4>

      <div className="mt-7 grid gap-3.5 sm:grid-cols-3">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            className="v3-quiz-opt flex items-center justify-center text-center"
            onClick={() => {
              if (opt === answerText) {
                setState('correct')
                setBurst((b) => b + 1)
              } else {
                setState('wrong')
              }
            }}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Duolingo bottom verdict banner */}
      <AnimatePresence>
        {state !== 'idle' && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            data-testid="v3-exam-feedback"
            data-state={state}
            className="mt-7 flex items-start gap-3 rounded-[20px] p-5"
            style={
              state === 'correct'
                ? { background: 'rgba(88, 204, 2, 0.16)', color: '#3c9600' }
                : { background: 'rgba(232, 68, 46, 0.12)', color: '#d83820' }
            }
          >
            <span
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white"
              style={{ background: state === 'correct' ? '#58cc02' : '#e8442e' }}
            >
              {state === 'correct' ? <Check size={20} strokeWidth={3.5} /> : <X size={20} strokeWidth={3.5} />}
            </span>
            <div>
              <p className="text-base font-black">
                {state === 'correct' ? (locale === 'zh' ? '答对了！' : 'Nailed it!') : (locale === 'zh' ? '差一点点！' : 'Almost!')}
              </p>
              <p className="mt-1 text-xs leading-relaxed font-semibold opacity-90">
                {state === 'correct'
                  ? (locale === 'zh' ? '答案就藏在原文里，思路对了！' : 'You found it right there in the passage.')
                  : d.wrong}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
