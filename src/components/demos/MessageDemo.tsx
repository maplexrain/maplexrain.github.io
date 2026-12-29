import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Play, RotateCcw, Trash2, X } from 'lucide-react'
import { useI18n } from '../../i18n'
import { EASE } from '../ui/motion'

/** 演示 05：消息即界面 —— 内嵌浏览器交接、chat.send 交互卡片、视频与右键删消息 */
export function MessageDemo() {
  const { t } = useI18n()
  const d = t.messageDemo

  return (
    <div>
      <div className="grid lg:grid-cols-12">
        <div className="border-b border-line lg:col-span-7 lg:border-r lg:border-b-0">
          <BrowserCard />
        </div>
        <div className="border-b border-line lg:col-span-5">
          <ChatSendCard />
        </div>
      </div>
      <div className="grid lg:grid-cols-12">
        <div className="border-b border-line lg:col-span-6 lg:border-r lg:border-b-0">
          <VideoCard />
        </div>
        <div className="lg:col-span-6">
          <ContextMenuCard />
        </div>
      </div>
      <p className="border-t border-line px-4 py-3 text-[12px] leading-relaxed text-faint">{d.fileLimitNote}</p>
    </div>
  )
}

function CardHead({ tag, title, desc }: { tag: string; title: string; desc: string }) {
  return (
    <div className="border-b border-line px-4 py-3">
      <span className="mono-label text-accent">{tag}</span>
      <p className="mt-2 text-[13px] font-medium text-ink">{title}</p>
      <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{desc}</p>
    </div>
  )
}

function BrowserCard() {
  const { t } = useI18n()
  const d = t.messageDemo
  const [phase, setPhase] = useState<'idle' | 'running' | 'handoff' | 'resumed'>('idle')
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (phase !== 'running') return
    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= d.traceSteps.length) {
          setPhase('handoff')
          return s
        }
        return s + 1
      })
    }, 820)
    return () => window.clearInterval(id)
  }, [phase, d.traceSteps.length])

  const start = () => {
    setStep(0)
    setPhase('running')
  }

  return (
    <div>
      <CardHead tag={d.card1Tag} title={d.card1Title} desc={d.card1Desc} />

      <div className="p-4">
        <div className="border border-line">
          <div className="flex border-b border-line">
            {d.tabs.map((tab, i) => (
              <span
                key={tab}
                className={`border-r border-line px-3 py-2 text-[11px] ${
                  i === 0 ? 'bg-panel text-ink' : 'text-faint'
                }`}
              >
                {tab}
              </span>
            ))}
          </div>
          <div className="border-b border-line px-3 py-2 font-mono text-[11px] break-all text-faint">{d.urlBar}</div>
          <div className="px-3 py-4 text-[13px] leading-relaxed text-muted">{d.browserBody}</div>

          <div className="border-t border-line px-3 py-3">
            <span className="mono-label">{d.traceIdle}</span>
            <ol className="mt-2 space-y-1.5">
              {d.traceSteps.map((line, i) => (
                <li
                  key={line}
                  className={`flex gap-2 font-mono text-[11px] transition-opacity duration-300 ${
                    step > i ? 'text-ink opacity-100' : 'text-faint opacity-35'
                  }`}
                >
                  <span className="text-accent">{String(i + 1).padStart(2, '0')}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </div>

          {phase === 'handoff' && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="flex flex-wrap items-center gap-3 border-t border-accent bg-accent/10 px-3 py-3"
            >
              <span className="flex-1 text-[12px] leading-relaxed text-ink">{d.handoffBanner}</span>
              <button
                type="button"
                onClick={() => setPhase('resumed')}
                className="bg-accent px-3 py-1.5 text-[12px] font-medium text-accent-ink"
              >
                {d.handoffBtn}
              </button>
            </motion.div>
          )}

          {phase === 'resumed' && (
            <div className="border-t border-line px-3 py-2.5 text-[12px] text-ok">{d.handoffResumed}</div>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2">
          {phase === 'idle' ? (
            <button
              type="button"
              onClick={start}
              className="inline-flex h-9 items-center gap-2 bg-accent px-3.5 text-[13px] font-medium text-accent-ink"
            >
              <Play size={13} />
              {t.ui.startBrowser}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setPhase('idle')
                setStep(0)
              }}
              className="inline-flex h-9 items-center gap-2 border border-line-strong px-3 text-[13px] text-ink transition-colors hover:border-ink"
            >
              <RotateCcw size={13} />
              {t.ui.restartBrowser}
            </button>
          )}
          {phase === 'running' && (
            <button
              type="button"
              onClick={() => setPhase('handoff')}
              className="mono-label border border-line px-2.5 py-1.5 transition-colors hover:border-line-strong hover:text-ink"
            >
              {d.handoffTrigger}
            </button>
          )}
        </div>

        <p className="mt-3 text-[12px] leading-relaxed text-faint">{d.webImagesNote}</p>
      </div>
    </div>
  )
}

function ChatSendCard() {
  const { t } = useI18n()
  const d = t.messageDemo
  const [minutes, setMinutes] = useState(60)
  const [level, setLevel] = useState(45)
  const [submitted, setSubmitted] = useState(false)

  return (
    <div>
      <CardHead tag={d.card2Tag} title={d.card2Title} desc={d.card2Desc} />

      <div className="p-4">
        <div className="border border-line p-4">
          <p className="text-[13px] font-medium text-ink">{d.quizCardTitle}</p>

          <div className="mt-4">
            <div className="flex items-center justify-between">
              <span className="mono-label">{d.minutesLabel}</span>
              <span className="font-mono text-[12px] text-ink">
                {minutes} {d.minutesUnit}
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={180}
              step={15}
              value={minutes}
              aria-label={d.minutesLabel}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="hairline-range mt-2"
            />
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between">
              <span className="mono-label">{d.levelLabel}</span>
              <span className="font-mono text-[12px] text-ink">{level}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={level}
              aria-label={d.levelLabel}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="hairline-range mt-2"
            />
          </div>

          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="bg-accent px-3.5 py-2 text-[12px] font-medium text-accent-ink"
            >
              {d.submitBtn}
            </button>
            {submitted && (
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mono-label border border-line px-2.5 py-2 transition-colors hover:border-line-strong hover:text-ink"
              >
                {d.editAgain}
              </button>
            )}
          </div>

          {submitted && <p className="mono-label mt-4 text-ok">{d.submittedTag}</p>}
        </div>

        <AnimatePresence>
          {submitted && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="mt-3 border-l-2 border-accent bg-panel px-3.5 py-2.5 text-[13px] leading-relaxed text-muted"
            >
              {d.tutorReplyPrefix}
              {minutes}
              {d.tutorReplyMid}
              {level}
              {d.tutorReplySuffix}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function VideoCard() {
  const { t } = useI18n()
  const d = t.messageDemo
  const [hover, setHover] = useState(false)
  const [modal, setModal] = useState(false)

  return (
    <div>
      <CardHead tag={d.card3Tag} title={d.card3Title} desc={d.card3Desc} />

      <div className="p-4">
        <button
          type="button"
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onClick={() => setModal(true)}
          className="group relative block w-full border border-line bg-panel"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <img
              src="/media/classroom.png"
              alt={d.videoPosterLabel}
              className={`h-full w-full object-cover transition-transform duration-700 ${
                hover ? 'scale-[1.03]' : 'scale-100'
              }`}
              loading="lazy"
            />
            <div className="absolute inset-x-0 bottom-0 h-px bg-line-strong">
              <motion.div
                className="h-px bg-accent"
                animate={{ width: hover ? '62%' : '18%' }}
                transition={{ duration: hover ? 2.4 : 0.3, ease: 'linear' }}
              />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-line px-3 py-2">
            <span className="mono-label">{hover ? d.playingBadge : d.idleBadge}</span>
            <span className="mono-label inline-flex items-center gap-1">
              <ArrowUpRight size={11} />
              {d.videoPosterLabel}
            </span>
          </div>
        </button>
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setModal(false)
            }}
          >
            <div className="absolute inset-0 bg-bg/85 backdrop-blur-[2px]" />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: EASE }}
              className="relative z-10 w-full max-w-3xl border border-line-strong bg-bg"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <span className="text-[13px] font-medium text-ink">{d.previewModalTitle}</span>
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  aria-label={t.nav.close}
                  className="text-faint transition-colors hover:text-ink"
                >
                  <X size={15} />
                </button>
              </div>
              <img src="/media/classroom.png" alt="" className="w-full" />
              <p className="border-t border-line px-4 py-3 text-[12px] leading-relaxed text-muted">
                {d.previewModalDesc}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ContextMenuCard() {
  const { t } = useI18n()
  const d = t.messageDemo
  const [deleted, setDeleted] = useState(false)
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menu) return
    const close = () => setMenu(null)
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [menu])

  return (
    <div className="h-full">
      <CardHead tag="message · context" title={d.rightClickTitle} desc={d.card3Desc} />

      <div ref={boxRef} className="relative p-4">
        {!deleted ? (
          <div
            onContextMenu={(e) => {
              e.preventDefault()
              const rect = boxRef.current?.getBoundingClientRect()
              if (!rect) return
              setMenu({ x: e.clientX - rect.left, y: e.clientY - rect.top })
            }}
            className="cursor-context-menu border border-line px-3.5 py-3 text-[13px] leading-relaxed text-muted transition-colors hover:border-line-strong"
          >
            {d.msgSample}
          </div>
        ) : (
          <div className="border border-dashed border-line-strong px-3.5 py-3">
            <p className="text-[12px] text-faint">{d.deletedNotice}</p>
            <button
              type="button"
              onClick={() => setDeleted(false)}
              className="mono-label mt-2 border border-line px-2 py-1 transition-colors hover:border-line-strong hover:text-ink"
            >
              {d.restoreBtn}
            </button>
          </div>
        )}

        <AnimatePresence>
          {menu && !deleted && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              style={{ left: Math.min(menu.x, 220), top: menu.y + 6 }}
              className="absolute z-20 border border-line-strong bg-bg shadow-[0_10px_40px_rgba(0,0,0,0.35)]"
            >
              <button
                type="button"
                onClick={() => {
                  setDeleted(true)
                  setMenu(null)
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-ink transition-colors hover:bg-panel"
              >
                <Trash2 size={13} className="text-accent" />
                {d.ctxDelete}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
