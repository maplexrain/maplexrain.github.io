import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeftRight,
  CheckCircle2,
  Globe,
  Hand,
  Lock,
  MousePointerClick,
  Pause,
  Play,
  Send,
  Trash2,
  X,
} from 'lucide-react'
import { useI18n } from '@/i18n'

export function MessageAnthology() {
  const { t } = useI18n()
  const d = t.messageDemo

  // Card 1: browser handoff
  const [traceCount, setTraceCount] = useState(0)
  const [handoff, setHandoff] = useState(false)
  const [resumed, setResumed] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [])

  const startBrowserDemo = () => {
    if (timerRef.current) window.clearInterval(timerRef.current)
    setTraceCount(1)
    setHandoff(false)
    setResumed(false)
    timerRef.current = window.setInterval(() => {
      setTraceCount((c) => {
        if (c >= 3) {
          if (timerRef.current) window.clearInterval(timerRef.current)
          setTimeout(() => setHandoff(true), 700)
          return 3
        }
        return c + 1
      })
    }, 850)
  }

  // Card 2: chat.send interactive card
  const [minutes, setMinutes] = useState(45)
  const [level, setLevel] = useState(40)
  const [submitted, setSubmitted] = useState<{ min: number; lvl: number } | null>(null)

  // Card 3: local video preview & right-click message
  const [hoveringVideo, setHoveringVideo] = useState(false)
  const [videoOpen, setVideoOpen] = useState(false)
  const [videoPlaying, setVideoPlaying] = useState(true)
  const [videoTime, setVideoTime] = useState(12)

  useEffect(() => {
    if (!videoOpen || !videoPlaying) return
    const tmr = window.setInterval(() => setVideoTime((v) => (v + 1) % 96), 1000)
    return () => window.clearInterval(tmr)
  }, [videoOpen, videoPlaying])

  const [msgDeleted, setMsgDeleted] = useState(false)
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null)
  const msgAreaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ctxMenu) return
    const close = () => setCtxMenu(null)
    window.addEventListener('click', close)
    window.addEventListener('contextmenu', close)
    return () => {
      window.removeEventListener('click', close)
      window.removeEventListener('contextmenu', close)
    }
  }, [ctxMenu])

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Card 1: Browser handoff */}
        <div className="flex flex-col rounded-2xl border border-line bg-paper/90 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h4 className="flex items-center gap-2 text-base font-semibold text-ink">
              <Globe size={18} className="text-seal" />
              {d.card1Title}
            </h4>
            <code className="rounded bg-sunken px-2 py-0.5 font-mono text-[10px] text-muted">{d.card1Tag}</code>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">{d.card1Desc}</p>

          {/* Embedded browser message */}
          <div className="mt-5 overflow-hidden rounded-xl border border-line bg-elevated">
            <div className="flex items-center border-b border-line bg-sunken/60">
              {d.tabs.map((tab, i) => (
                <div
                  key={tab}
                  className={`flex items-center gap-1.5 px-3 py-2 text-[11px] ${
                    i === 0 ? 'bg-elevated font-medium text-ink' : 'text-faint'
                  }`}
                >
                  <Globe size={10} className={i === 0 ? 'text-seal' : ''} />
                  <span className="max-w-[150px] truncate">{tab}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 border-b border-line px-3 py-1.5">
              <Lock size={10} className="text-moss" />
              <span className="truncate font-mono text-[10px] text-muted">{d.urlBar}</span>
            </div>
            <div className="p-4 text-xs leading-relaxed text-muted">
              <p>{d.browserBody}</p>
              {/* Fake search bar */}
              <div className="mt-3 flex items-center justify-between rounded-md border border-line bg-paper px-2.5 py-1.5 text-[11px]">
                <span className={traceCount >= 2 ? 'text-ink font-mono' : 'text-faint'}>
                  {traceCount >= 2 ? 'oxidative phosphorylation review' : 'Search…'}
                </span>
                {handoff ? (
                  <span className="rounded bg-seal/10 px-1.5 py-0.5 text-[9px] text-seal">handoff</span>
                ) : traceCount >= 3 ? (
                  <span className="text-[9px] text-moss">search submitted</span>
                ) : null}
              </div>
            </div>
          </div>

          {/* Execution trace */}
          <div className="mt-4 space-y-1.5 font-mono text-[11px] text-muted">
            {traceCount === 0 ? <div className="text-faint">{d.traceIdle}</div> : null}
            {d.traceSteps.slice(0, traceCount).map((line) => (
              <motion.div
                key={line}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2"
              >
                <CheckCircle2 size={11} className="text-moss shrink-0" />
                <span className="truncate" title={line}>{line}</span>
              </motion.div>
            ))}
          </div>

          <AnimatePresence>
            {handoff && !resumed ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="mt-3 rounded-xl border border-seal/40 bg-seal/8 p-3"
              >
                <div className="flex items-start gap-2 text-xs text-seal font-medium">
                  <Hand size={15} className="mt-0.5 shrink-0" />
                  <span>{d.handoffBanner}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResumed(true)
                    setHandoff(false)
                  }}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-seal px-3 py-1.5 text-xs font-semibold text-seal-on hover:bg-seal-strong cursor-pointer"
                >
                  <ArrowLeftRight size={12} />
                  {d.handoffBtn}
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {resumed ? (
            <div className="mt-3 rounded-xl bg-moss/10 px-3 py-2.5 text-xs font-medium text-moss">
              {d.handoffResumed}
            </div>
          ) : null}

          <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-md text-[11px] text-faint">{d.webImagesNote}</p>
            <button
              type="button"
              onClick={startBrowserDemo}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-elevated px-3.5 py-1.5 text-xs font-medium text-ink hover:border-seal/50 hover:text-seal cursor-pointer"
            >
              <Play size={12} />
              {d.handoffTrigger}
            </button>
          </div>
        </div>

        {/* Card 2: chat.send free interactive card */}
        <div className="flex flex-col rounded-2xl border border-line bg-paper/90 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h4 className="flex items-center gap-2 text-base font-semibold text-ink">
              <Send size={17} className="text-seal" />
              {d.card2Title}
            </h4>
            <code className="rounded bg-sunken px-2 py-0.5 font-mono text-[10px] text-muted">{d.card2Tag}</code>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">{d.card2Desc}</p>

          {/* Message stream */}
          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-line bg-elevated p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-ink">
                <span>{d.quizCardTitle}</span>
                <span className="rounded bg-sunken px-1.5 py-0.5 font-mono text-[9px] font-normal text-faint">iframe · sandbox</span>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <div className="flex justify-between text-xs text-muted">
                    <span>{d.minutesLabel}</span>
                    <span className="font-mono font-semibold text-ink">
                      {minutes} {d.minutesUnit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={120}
                    step={5}
                    value={minutes}
                    onChange={(e) => setMinutes(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[var(--seal)] cursor-pointer"
                    aria-label={d.minutesLabel}
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-muted">
                    <span>{d.levelLabel}</span>
                    <span className="font-mono font-semibold text-ink">{level}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={level}
                    onChange={(e) => setLevel(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[var(--seal)] cursor-pointer"
                    aria-label={d.levelLabel}
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  {submitted ? (
                    <span className="text-[11px] font-medium text-moss">{d.submittedTag}</span>
                  ) : <span />}
                  {submitted ? (
                    <button
                      type="button"
                      onClick={() => setSubmitted(null)}
                      className="rounded-lg border border-line px-3 py-1.5 text-xs text-muted hover:text-ink cursor-pointer"
                    >
                      {d.editAgain}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSubmitted({ min: minutes, lvl: level })}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-medium text-paper hover:bg-seal hover:text-seal-on transition-colors cursor-pointer"
                    >
                      <Send size={11} />
                      {d.submitBtn}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <AnimatePresence>
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-start gap-2.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-seal/15 text-xs font-bold text-seal">导</span>
                  <div className="rounded-2xl rounded-tl-sm border border-line bg-elevated px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                    {d.tutorReplyPrefix}
                    <strong className="text-seal">{submitted.min}</strong>
                    {d.tutorReplyMid}
                    <strong className="text-seal">{submitted.lvl}</strong>
                    {d.tutorReplySuffix}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <p className="mt-auto pt-4 text-[11px] text-faint">{d.fileLimitNote}</p>
        </div>
      </div>

      {/* Card 3: Local video + message context menu */}
      <div className="grid gap-6 lg:grid-cols-2 rounded-2xl border border-line bg-elevated p-5 sm:p-6">
        <div>
          <div className="flex items-center justify-between">
            <h4 className="text-base font-semibold text-ink">{d.card3Title}</h4>
            <code className="rounded bg-sunken px-2 py-0.5 font-mono text-[10px] text-muted">{d.card3Tag}</code>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">{d.card3Desc}</p>

          <button
            type="button"
            onMouseEnter={() => setHoveringVideo(true)}
            onMouseLeave={() => setHoveringVideo(false)}
            onClick={() => setVideoOpen(true)}
            className="group relative mt-5 block h-44 w-full overflow-hidden rounded-xl border border-line bg-sunken text-left cursor-pointer"
          >
            <svg viewBox="0 0 480 180" className="absolute inset-0 h-full w-full">
              <defs>
                <linearGradient id="vid-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--seal)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--indigo)" stopOpacity="0.16" />
                </linearGradient>
              </defs>
              <rect width="480" height="180" fill="url(#vid-grad)" />
              {[0, 1, 2, 3].map((k) => {
                const pts: string[] = []
                for (let x = 0; x <= 480; x += 12) {
                  const amp = hoveringVideo ? 22 + k * 8 : 12 + k * 4
                  const freq = hoveringVideo ? 0.025 + k * 0.004 : 0.018
                  const phase = hoveringVideo ? performance.now() * 0.003 + k : k * 1.4
                  const y = 90 + Math.sin(x * freq + phase) * amp
                  pts.push(`${x},${y.toFixed(1)}`)
                }
                return (
                  <polyline
                    key={k}
                    points={pts.join(' ')}
                    fill="none"
                    stroke={k === 1 ? 'var(--seal)' : 'var(--muted)'}
                    strokeOpacity={k === 1 ? 0.9 : 0.4}
                    strokeWidth={k === 1 ? 2.5 : 1.5}
                  />
                )
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper/90 text-seal shadow-lg backdrop-blur transition-transform group-hover:scale-110">
                {hoveringVideo ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
              </span>
            </div>

            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px]">
              <span className="rounded-full bg-paper/90 px-2.5 py-1 font-medium text-ink backdrop-blur">
                {hoveringVideo ? d.playingBadge : d.idleBadge}
              </span>
              <span className="rounded-full bg-paper/80 px-2 py-1 text-muted backdrop-blur">
                {fmtTime(videoTime)} / 1:36
              </span>
            </div>
          </button>
          <p className="mt-2 text-[11px] text-faint">{d.videoPosterLabel}</p>
        </div>

        {/* Right-click message demo */}
        <div className="flex flex-col justify-between rounded-xl border border-line bg-paper/70 p-4 sm:p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <MousePointerClick size={14} className="text-seal" />
              {d.rightClickTitle}
            </div>

            <div ref={msgAreaRef} className="relative mt-4 space-y-3 min-h-[120px]">
              {!msgDeleted ? (
                <motion.div
                  layout
                  onContextMenu={(e) => {
                    e.preventDefault()
                    const parent = msgAreaRef.current?.getBoundingClientRect()
                    if (!parent) return
                    setCtxMenu({ x: e.clientX - parent.left, y: e.clientY - parent.top })
                  }}
                  className="max-w-[92%] cursor-context-menu select-none rounded-2xl rounded-tl-sm border border-line bg-elevated px-4 py-3 text-xs leading-relaxed text-ink shadow-sm hover:border-seal/40"
                >
                  {d.msgSample}
                </motion.div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-dashed border-line p-4 text-xs text-moss">
                  {d.deletedNotice}
                </motion.div>
              )}

              <AnimatePresence>
                {ctxMenu ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    style={{ left: ctxMenu.x, top: ctxMenu.y }}
                    className="absolute z-30 w-52 overflow-hidden rounded-xl border border-line bg-elevated py-1.5 shadow-xl"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMsgDeleted(true)
                        setCtxMenu(null)
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-seal hover:bg-seal/10 cursor-pointer"
                    >
                      <Trash2 size={13} />
                      {d.ctxDelete}
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>

          {msgDeleted ? (
            <button
              type="button"
              onClick={() => setMsgDeleted(false)}
              className="mt-3 self-start rounded-lg border border-line px-3 py-1.5 text-xs text-muted hover:text-ink cursor-pointer"
            >
              {d.restoreBtn}
            </button>
          ) : (
            <p className="mt-3 text-[11px] text-faint">
              {t.messageDemo.ctxDelete} · local only
            </p>
          )}
        </div>
      </div>

      {/* Video lightbox illustration */}
      <AnimatePresence>
        {videoOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setVideoOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#17150f] text-[#f5f2eb] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <span className="text-xs font-medium">{d.previewModalTitle}</span>
                <button
                  type="button"
                  onClick={() => setVideoOpen(false)}
                  className="rounded-full p-1 hover:bg-white/10 cursor-pointer"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="relative h-56 bg-gradient-to-br from-[#2b221a] to-[#151d24] sm:h-72 flex items-center justify-center overflow-hidden">
                <motion.div
                  animate={videoPlaying ? { scale: [1, 1.12, 1], opacity: [0.4, 0.7, 0.4] } : {}}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="h-44 w-44 rounded-full bg-[#a8432f]/40 blur-3xl"
                />
                <div className="absolute text-center">
                  <div className="font-display text-4xl italic text-white/90">{fmtTime(videoTime)}</div>
                  <div className="mt-1 font-mono text-[10px] text-white/50">Range stream · position saved every 3s</div>
                </div>
              </div>
              <div className="p-4">
                <input
                  type="range"
                  min={0}
                  max={95}
                  value={videoTime}
                  onChange={(e) => setVideoTime(Number(e.target.value))}
                  className="w-full accent-[#a8432f] cursor-pointer"
                  aria-label="progress"
                />
                <div className="mt-2 flex items-center justify-between text-xs text-white/70">
                  <button
                    type="button"
                    onClick={() => setVideoPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-white hover:bg-white/20 cursor-pointer"
                  >
                    {videoPlaying ? <Pause size={12} /> : <Play size={12} />}
                    {videoPlaying ? 'Pause' : 'Play'}
                  </button>
                  <span className="font-mono text-[11px]">{fmtTime(videoTime)} / 1:36</span>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-white/50">{d.previewModalDesc}</p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
