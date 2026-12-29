import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Pause, Play, SkipForward, X } from 'lucide-react'
import { useI18n } from '../../i18n'
import { EASE } from '../ui/motion'

const TOTAL = 10
const SPEEDS = [1, 2, 4] as const

/** 演示 02：三角色团队 —— Role × Work 双层执行、Relay 交接台、后台不中止 */
export function TeamDemo() {
  const { t } = useI18n()
  const d = t.teamDemo
  const [mode, setMode] = useState<'auto' | 'at'>('auto')
  const [stage, setStage] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1)
  const [tabsClosed, setTabsClosed] = useState(false)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setStage((s) => {
        if (s >= TOTAL) {
          setPlaying(false)
          return s
        }
        return s + 1
      })
    }, 1100 / speed)
    return () => window.clearInterval(id)
  }, [playing, speed])

  const laneProgress = (i: number) => Math.min(100, Math.max(0, ((stage - (3 + i)) / 3) * 100))
  const done = stage >= TOTAL

  const switchMode = (next: 'auto' | 'at') => {
    setMode(next)
    setStage(1)
    setPlaying(false)
  }

  const togglePlay = () => {
    if (done) {
      setStage(1)
      setPlaying(true)
      return
    }
    setPlaying((v) => !v)
  }

  return (
    <div>
      <div className="grid lg:grid-cols-12">
        {/* 群聊 */}
        <div className="border-b border-line lg:col-span-7 lg:border-r lg:border-b-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div>
              <p className="text-[13px] font-medium text-ink">{d.groupName}</p>
              <p className="mt-1 text-[11px] text-faint">{d.groupSub}</p>
            </div>
            <div className="flex border border-line">
              {(['auto', 'at'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => switchMode(key)}
                  className={`px-3 py-1.5 text-[12px] transition-colors ${
                    mode === key ? 'bg-panel text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {key === 'auto' ? d.modeAuto : d.modeAt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 p-4">
            <motion.div
              key={`${mode}-user`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="ml-auto max-w-[85%] border-l-2 border-accent bg-panel px-3.5 py-2.5 text-[13px] leading-relaxed text-ink"
            >
              {mode === 'auto' ? d.userMsgAuto : d.userMsgAt}
            </motion.div>

            {stage >= 2 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="border border-line px-3 py-2"
              >
                <span className="mono-label text-accent">{mode === 'auto' ? d.dispatchBadge : d.atBadge}</span>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {d.works.map((work) => {
                    const role = d.roles.find((r) => r.id === work.roleId)
                    return (
                      <span key={work.roleId} className="inline-flex items-center gap-1.5 text-[12px] text-muted">
                        <span className="flex h-4 w-4 items-center justify-center bg-accent text-[10px] font-semibold text-accent-ink">
                          {role?.mark}
                        </span>
                        {role?.name}
                      </span>
                    )
                  })}
                </div>
              </motion.div>
            )}

            <AnimatePresence initial={false}>
              {d.roles.map((role, i) =>
                stage >= 7 + i ? (
                  <motion.div
                    key={`${mode}-${role.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="max-w-[88%] border border-line px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-4 w-4 items-center justify-center bg-accent text-[10px] font-semibold text-accent-ink">
                        {role.mark}
                      </span>
                      <span className="text-[12px] font-medium text-ink">{role.name}</span>
                      <span className="mono-label">{role.duty}</span>
                    </div>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted">
                      {d.replies[role.id as keyof typeof d.replies]}
                    </p>
                  </motion.div>
                ) : null,
              )}
            </AnimatePresence>
          </div>

          {/* 传输控制 */}
          <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex h-8 items-center gap-2 bg-accent px-3 text-[12px] font-medium text-accent-ink"
            >
              {playing ? <Pause size={12} /> : <Play size={12} />}
              {playing ? t.ui.pause : done ? d.replayBtn : d.playBtn}
            </button>
            <button
              type="button"
              onClick={() => setStage((s) => Math.min(TOTAL, s + 1))}
              disabled={done}
              className="inline-flex h-8 items-center gap-1.5 border border-line-strong px-3 text-[12px] text-ink transition-colors hover:border-ink disabled:opacity-40"
            >
              <SkipForward size={12} />
              {t.ui.step}
            </button>
            <div className="flex items-center gap-1">
              <span className="mono-label mr-1">{t.ui.speed}</span>
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`mono-label h-8 border px-2 transition-colors ${
                    speed === s ? 'border-accent text-ink' : 'border-line hover:border-line-strong'
                  }`}
                >
                  {s}×
                </button>
              ))}
            </div>
            <span className="mono-label ml-auto">
              {String(stage).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* work 泳道 + relay + 交付 */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="mono-label">WORK · 03</span>
            <button
              type="button"
              onClick={() => setTabsClosed((v) => !v)}
              className="mono-label inline-flex items-center gap-1.5 border border-line px-2 py-1 transition-colors hover:border-line-strong hover:text-ink"
            >
              <X size={11} />
              {tabsClosed ? t.ui.openTabs : t.ui.closeTabs}
            </button>
          </div>

          {tabsClosed ? (
            <div className="border-b border-line px-4 py-4">
              <p className="mono-label text-accent">{t.ui.tabsClosed}</p>
              <div className="mt-3 space-y-2">
                {d.works.map((work, i) => {
                  const progress = laneProgress(i)
                  return (
                    <div key={work.roleId} className="flex items-center gap-3">
                      <span className="mono-label w-16 shrink-0">{work.roleId}</span>
                      <div className="relative h-3 flex-1">
                        <div className="ticks absolute inset-0" />
                        <motion.div
                          className="absolute inset-y-0 left-0 bg-accent/25"
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.5, ease: EASE }}
                        />
                      </div>
                      <span className="mono-label w-12 shrink-0 text-right">
                        {progress >= 100 ? 'DONE' : `${Math.round(progress)}%`}
                      </span>
                    </div>
                  )
                })}
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-muted">{d.closeWorkNote}</p>
            </div>
          ) : (
            <div className="border-b border-line">
              {d.works.map((work, i) => {
                const role = d.roles.find((r) => r.id === work.roleId)
                const progress = laneProgress(i)
                const finished = progress >= 100
                return (
                  <div key={work.roleId} className="border-b border-line px-4 py-3 last:border-b-0">
                    <div className="flex items-center gap-2">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center bg-accent text-[10px] font-semibold text-accent-ink">
                        {role?.mark}
                      </span>
                      <span className="flex-1 truncate text-[12px] text-ink">{work.title}</span>
                      <span className={`mono-label ${finished ? 'text-ok' : 'text-faint'}`}>
                        {finished ? 'DONE' : progress > 0 ? `${Math.round(progress)}%` : 'IDLE'}
                      </span>
                    </div>
                    <div className="relative mt-2.5 h-3">
                      <div className="ticks absolute inset-0" />
                      <motion.div
                        className="absolute inset-y-0 left-0 bg-accent/25"
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5, ease: EASE }}
                      />
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-faint">{work.output}</p>
                  </div>
                )
              })}
            </div>
          )}

          <div className="border-b border-line px-4 py-3">
            <span className="mono-label text-accent">{d.relayLabel}</span>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{d.relaySub}</p>
            <div className="mt-3 grid grid-cols-3 gap-px border border-line bg-line">
              {[
                { name: 'route.outline', size: '1.2 kB' },
                { name: 'exam.items', size: '840 B' },
                { name: 'lab.params', size: '2.4 kB' },
              ].map((entry) => (
                <div key={entry.name} className="bg-bg px-2.5 py-2">
                  <p className="truncate font-mono text-[11px] text-ink">{entry.name}</p>
                  <p className="mono-label mt-1">{entry.size}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="px-4 py-3">
            <span className="mono-label">{d.deliveryTitle}</span>
            {stage >= TOTAL ? (
              <ul className="mt-2.5 space-y-2">
                {d.works.map((work) => (
                  <motion.li
                    key={work.output}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="flex items-start gap-2 font-mono text-[11px] text-ink"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-ok" />
                    {work.output}
                  </motion.li>
                ))}
              </ul>
            ) : (
              <p className="mono-label mt-2.5">…</p>
            )}
            <p className="mt-3 border-t border-line pt-3 text-[12px] leading-relaxed text-muted">
              {d.referencesRule}
            </p>
          </div>
        </div>
      </div>

      {/* 架构说明 */}
      <div className="grid border-t border-line lg:grid-cols-12">
        <div className="border-b border-line lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="border-b border-line px-4 py-3">
            <span className="mono-label text-accent">{d.archRole}</span>
            <p className="mt-1.5 text-[13px] text-ink">{d.archRoleSub}</p>
          </div>
          <div className="px-4 py-3">
            <span className="mono-label">{d.archWork}</span>
            <p className="mt-1.5 text-[13px] text-ink">{d.archWorkSub}</p>
          </div>
        </div>
        <div className="lg:col-span-8">
          <p className="border-b border-line px-4 py-3 text-[13px] font-medium text-ink">{d.archTitle}</p>
          <ol>
            {d.archPoints.map((point, i) => (
              <li
                key={point}
                className="flex gap-3 border-b border-line px-4 py-2.5 text-[12px] leading-relaxed text-muted last:border-b-0"
              >
                <span className="mono-label shrink-0">{String(i + 1).padStart(2, '0')}</span>
                <span>{point}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
