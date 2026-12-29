import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import {
  ArrowRight,
  Bot,
  CheckCheck,
  Cpu,
  Database,
  EyeOff,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Send,
  User,
} from 'lucide-react'
import { useI18n } from '@/i18n'

const MAX_STAGE = 8

function roleColor(roleId: string) {
  if (roleId === 'examiner') return 'bg-ochre/15 text-ochre'
  if (roleId === 'designer') return 'bg-indigo/15 text-indigo'
  return 'bg-seal/15 text-seal'
}

export function AgentTeamDemo() {
  const { t, locale } = useI18n()
  const d = t.teamDemo
  const rootRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, { once: true, amount: 0.3 })

  const [mode, setMode] = useState<'auto' | 'at'>('auto')
  const [stage, setStage] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [tabsClosed, setTabsClosed] = useState(false)
  const [autoStarted, setAutoStarted] = useState(false)

  useEffect(() => {
    if (inView && !autoStarted) {
      setAutoStarted(true)
      setStage(1)
      setPlaying(true)
    }
  }, [inView, autoStarted])

  useEffect(() => {
    if (!playing) return
    if (stage >= MAX_STAGE) {
      setPlaying(false)
      return
    }
    const timer = window.setTimeout(() => {
      setStage((s) => Math.min(MAX_STAGE, s + 1))
    }, 1250 / speed)
    return () => window.clearTimeout(timer)
  }, [playing, stage, speed])

  // Per-work completion stage (staggered finishes)
  const workDoneStage = [5, 7, 6]
  const workProgress = (idx: number) => {
    if (stage < 2) return 0
    const doneAt = workDoneStage[idx]
    const p = (stage - 2) / (doneAt - 2)
    return Math.min(100, Math.round(p * 100))
  }

  const startPlayback = () => {
    if (stage >= MAX_STAGE) {
      setStage(1)
    } else if (stage === 0) {
      setStage(1)
    }
    setPlaying(true)
  }

  const restart = (nextMode?: 'auto' | 'at') => {
    if (nextMode) setMode(nextMode)
    setStage(1)
    setPlaying(true)
  }

  return (
    <div ref={rootRef} className="grid gap-6 lg:grid-cols-12">
      {/* Left: group chat + works + relay */}
      <div className="lg:col-span-7 rounded-2xl border border-line bg-paper/95 overflow-hidden flex flex-col">
        {/* Group header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-elevated px-4 py-3 sm:px-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Bot size={16} className="text-seal" />
              {d.groupName}
            </div>
            <div className="mt-0.5 text-[11px] text-faint">{d.groupSub}</div>
          </div>
          <div className="flex items-center rounded-full border border-line bg-paper p-0.5">
            {(['auto', 'at'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => restart(m)}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  mode === m ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
                }`}
              >
                {m === 'auto' ? d.modeAuto : d.modeAt}
              </button>
            ))}
          </div>
        </div>

        {/* Playback controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunken/40 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => (playing ? setPlaying(false) : startPlayback())}
              className="inline-flex items-center gap-1.5 rounded-full bg-seal px-3 py-1 text-[11px] font-medium text-seal-on hover:bg-seal-strong transition-colors cursor-pointer"
            >
              {playing ? <Pause size={11} /> : <Play size={11} />}
              {stage === 0 ? d.playBtn : playing ? d.pauseBtn : stage >= MAX_STAGE ? d.replayBtn : d.playBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                setStage((s) => Math.min(MAX_STAGE, s + 1))
              }}
              disabled={stage >= MAX_STAGE}
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] text-muted hover:text-ink disabled:opacity-40 cursor-pointer"
            >
              <FastForward size={11} />
              {d.stepNext}
            </button>
            <button
              type="button"
              onClick={() => {
                setStage(1)
                setPlaying(true)
              }}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted hover:text-ink cursor-pointer"
              aria-label={d.replayBtn}
              title={d.replayBtn}
            >
              <RotateCcw size={12} />
            </button>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-faint">
            <span>{d.speedLabel}</span>
            {[0.6, 1, 1.8].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`rounded px-1.5 py-0.5 cursor-pointer ${speed === s ? 'bg-ink text-paper' : 'hover:text-ink'}`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Chat stream */}
        <div className="flex-1 space-y-3 p-4 sm:p-5 min-h-[250px]">
          <AnimatePresence initial={false}>
            {stage >= 1 ? (
              <motion.div
                key="user"
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="flex justify-end"
              >
                <div className="max-w-[88%] rounded-2xl rounded-br-sm border border-line bg-elevated px-3.5 py-2.5 text-xs leading-relaxed text-ink shadow-sm sm:text-[13px]">
                  <div className="mb-1 flex items-center justify-end gap-1 text-[10px] text-faint">
                    <span>{locale === 'zh' ? '你' : 'You'}</span>
                    <User size={10} />
                  </div>
                  {mode === 'auto' ? d.userMsgAuto : d.userMsgAt}
                </div>
              </motion.div>
            ) : null}

            {stage >= 2 ? (
              <motion.div
                key="dispatch"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-seal/30 bg-seal/5 px-3 py-2"
              >
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-seal">
                  {mode === 'auto' ? d.dispatchBadge : d.atBadge}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {d.roles.map((r) => (
                    <span key={r.id} className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${roleColor(r.id)}`}>
                      @{r.name}
                    </span>
                  ))}
                </div>
              </motion.div>
            ) : null}

            {/* Role replies */}
            {d.roles.map((role, idx) => {
              const replyStage = [7, 8, 7][idx]
              if (stage < replyStage) return null
              const work = d.works[idx]
              return (
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2.5"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${roleColor(role.id)}`}
                  >
                    {role.mark}
                  </span>
                  <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-line bg-elevated px-3.5 py-2.5 shadow-sm">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-xs font-semibold text-ink">{role.name}</span>
                      <span className="font-mono text-[9px] uppercase text-faint">{role.id}</span>
                    </div>
                    <p className="text-xs leading-relaxed text-muted sm:text-[13px]">{d.replies[role.id as 'tutor' | 'examiner' | 'designer']}</p>

                    {/* Delivery list */}
                    <div className="mt-2.5 rounded-xl border border-line bg-paper/80 p-2.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-ink">
                        <CheckCheck size={12} className="text-moss" />
                        {d.deliveryTitle}
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 font-mono text-[10px] text-seal">
                        <ArrowRight size={11} />
                        <span>{work.output}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>

          {stage === 0 ? (
            <div className="py-10 text-center text-xs text-faint">
              {d.playBtn} →
            </div>
          ) : null}
        </div>

        {/* Works monitor */}
        {stage >= 2 ? (
          <div className="border-t border-line bg-sunken/35 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
                <Cpu size={13} className="text-seal" />
                {d.closeWorkNote}
              </span>
              <button
                type="button"
                onClick={() => setTabsClosed((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors cursor-pointer ${
                  tabsClosed
                    ? 'border-seal bg-seal text-seal-on'
                    : 'border-line bg-elevated text-muted hover:text-ink'
                }`}
              >
                <EyeOff size={11} />
                {locale === 'zh' ? (tabsClosed ? '已关闭 work 页签（任务仍在跑）' : '试试关闭 work 页签') : tabsClosed ? 'Work tabs closed (still running)' : 'Close work tabs'}
              </button>
            </div>

            <div className="space-y-2">
              {d.works.map((w, idx) => {
                const prog = workProgress(idx)
                const done = prog >= 100
                if (tabsClosed && !done) {
                  return (
                    <div key={w.title} className="flex items-center justify-between rounded-lg border border-dashed border-line bg-elevated/60 px-3 py-1.5 text-[11px]">
                      <span className="text-muted line-through">{w.title}</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-moss">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-moss" />
                        background {prog}%
                      </span>
                    </div>
                  )
                }
                return (
                  <div key={w.title} className="rounded-xl border border-line bg-elevated px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-ink">{w.title}</span>
                      <span className={`font-mono text-[10px] ${done ? 'text-moss' : 'text-seal'}`}>
                        {done ? 'DONE' : `${prog}%`}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ease-out ${done ? 'bg-moss' : 'bg-seal'}`}
                        style={{ width: `${prog}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Data relay */}
            <motion.div
              animate={stage >= 3 && stage <= 6 ? { borderColor: 'var(--seal)' } : { borderColor: 'var(--line)' }}
              className="rounded-xl border bg-paper/90 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-ink">
                  <Database size={12} className="text-seal" />
                  {d.relayLabel}
                </span>
                <code className="rounded bg-sunken px-1.5 py-0.5 font-mono text-[10px] text-seal">list → metadata</code>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">{d.relaySub}</p>
            </motion.div>

            <p className="text-[10px] leading-relaxed text-faint">{d.referencesRule}</p>
          </div>
        ) : null}

        {/* Role roster */}
        <div className="grid grid-cols-3 border-t border-line bg-elevated divide-x divide-line">
          {d.roles.map((r) => (
            <div key={r.id} className="p-3">
              <div className="flex items-center gap-1.5">
                <span className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold ${roleColor(r.id)}`}>
                  {r.mark}
                </span>
                <span className="text-xs font-semibold text-ink">{r.name}</span>
              </div>
              <p className="mt-1.5 text-[10px] leading-relaxed text-faint">{r.duty}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: architecture explanation */}
      <div className="lg:col-span-5 rounded-2xl border border-line bg-elevated p-6 sm:p-7 flex flex-col">
        <h4 className="font-display text-2xl leading-snug text-ink">{d.archTitle}</h4>

        <div className="mt-6 space-y-3">
          <div className="rounded-2xl border border-seal/25 bg-seal/5 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-seal">{d.archRole}</span>
              <Send size={14} className="text-seal" />
            </div>
            <p className="mt-1.5 text-xs text-muted">{d.archRoleSub}</p>
          </div>

          <div className="flex items-center justify-center gap-6 text-faint">
            <motion.div
              animate={{ y: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              className="flex items-center gap-1 font-mono text-[10px] text-seal"
            >
              ↓ execute api.*
            </motion.div>
            <motion.div
              animate={{ y: [4, 0, 4] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              className="flex items-center gap-1 font-mono text-[10px] text-moss"
            >
              ↑ deliverables
            </motion.div>
          </div>

          <div className="rounded-2xl border border-line bg-paper p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-ink">{d.archWork}</span>
              <Cpu size={14} className="text-muted" />
            </div>
            <p className="mt-1.5 text-xs text-muted">{d.archWorkSub}</p>
          </div>
        </div>

        <ul className="mt-6 space-y-3.5">
          {d.archPoints.map((pt) => (
            <li key={pt} className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-seal" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
