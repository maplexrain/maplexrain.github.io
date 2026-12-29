import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileCheck2,
  Image as ImageIcon,
  Lock,
  Monitor,
  QrCode,
  RotateCcw,
  ScanText,
  ShieldAlert,
  X,
} from 'lucide-react'
import { useI18n } from '@/i18n'

interface Segment {
  text: string
  id?: string
  kind?: string
}

export function OpenBookDemo() {
  const { t, locale } = useI18n()
  const d = t.examDemo
  const [mode, setMode] = useState<'open' | 'closed'>('open')

  const [selectedBlank, setSelectedBlank] = useState<string | null>('q1')
  const [filled, setFilled] = useState<Record<string, string>>({})
  const [misses, setMisses] = useState<Record<string, number>>({})
  const [shaking, setShaking] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'wrong' | 'info'; text: string } | null>(null)
  const [manualFor, setManualFor] = useState<string | null>(null)
  const [manualText, setManualText] = useState('')
  const [zoomExam, setZoomExam] = useState(false)

  const fmt = (template: string, vars: Record<string, string | number>) => {
    let out = template
    for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v))
    return out
  }

  const answers = d.answers as Record<string, string>
  const correctTotal = Object.keys(answers).filter((k) => filled[k] === answers[k]).length

  const applyAnswer = (qid: string, text: string) => {
    if (text.trim() === answers[qid]) {
      const nextFilled = { ...filled, [qid]: answers[qid] }
      setFilled(nextFilled)
      const nextBlank = d.questions.find((q) => !nextFilled[q.id])
      setSelectedBlank(nextBlank ? nextBlank.id : null)
      setFeedback({
        kind: 'ok',
        text: locale === 'zh' ? `✓ 已填入原文：「${answers[qid]}」` : `✓ Filled verbatim: “${answers[qid]}”`,
      })
    } else {
      const nextMiss = (misses[qid] || 0) + 1
      setMisses((prev) => ({ ...prev, [qid]: nextMiss }))
      const nextFilled = { ...filled }
      delete nextFilled[qid]
      setFilled(nextFilled)
      setShaking(qid)
      window.setTimeout(() => setShaking(null), 450)
      setFeedback({ kind: 'wrong', text: d.wrongMsg })
    }
  }

  const handleHighlightClick = (seg: Segment) => {
    if (!selectedBlank) {
      setFeedback({ kind: 'info', text: d.clickBlankFirst })
      return
    }
    applyAnswer(selectedBlank, seg.text)
  }

  const resetAll = () => {
    setSelectedBlank('q1')
    setFilled({})
    setMisses({})
    setFeedback(null)
    setManualFor(null)
    setManualText('')
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Mode switch */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full border border-line bg-paper p-1">
          <button
            type="button"
            onClick={() => setMode('open')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'open' ? 'bg-seal text-seal-on shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            <BookOpen size={13} />
            {d.modeOpen}
          </button>
          <button
            type="button"
            onClick={() => setMode('closed')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'closed' ? 'bg-ink text-paper shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            <Lock size={13} />
            {d.modeClosed}
          </button>
        </div>
        {mode === 'open' ? (
          <div className="flex flex-wrap items-center gap-2">
            {d.openFacts.map((fact) => (
              <span key={fact} className="rounded-full border border-seal/20 bg-seal/6 px-2.5 py-1 text-[11px] font-medium text-seal">
                {fact}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <AnimatePresence mode="wait">
        {mode === 'open' ? (
          <motion.div
            key="open"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sunken/60 px-4 py-3">
              <p className="text-xs leading-relaxed text-muted max-w-4xl">{d.instruction}</p>
              <div className="flex items-center gap-3 shrink-0">
                <span className="rounded-lg bg-moss/12 px-2.5 py-1 font-mono text-xs font-semibold text-moss">
                  {fmt(d.correctCount, { done: correctTotal, total: d.questions.length })}
                </span>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1 text-xs text-muted hover:text-ink cursor-pointer"
                >
                  <RotateCcw size={12} />
                  {d.resetBtn}
                </button>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {/* Question paper */}
              <div className="rounded-2xl border border-line bg-elevated p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <h4 className="text-sm font-semibold text-ink">{d.questionTitle}</h4>
                  <span className="rounded-md bg-seal/10 px-2 py-0.5 text-[10px] font-medium text-seal">{d.paperTag}</span>
                </div>

                <div className="mt-5 space-y-4">
                  {d.questions.map((q, idx) => {
                    const isSelected = selectedBlank === q.id
                    const val = filled[q.id]
                    const isCorrect = val && val === answers[q.id]
                    const missCount = misses[q.id] || 0
                    const showAnswer = missCount > 3

                    return (
                      <div
                        key={q.id}
                        className={`rounded-xl border p-4 transition-colors ${
                          isSelected ? 'border-seal/50 bg-seal/4' : 'border-line bg-paper/70'
                        }`}
                      >
                        <p className="text-xs leading-relaxed font-medium text-ink sm:text-[13px]">{q.prompt}</p>

                        <div className="mt-3 flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBlank(q.id)
                              setManualFor(null)
                              setFeedback(null)
                            }}
                            onDoubleClick={() => {
                              setManualFor(q.id)
                              setManualText(val || '')
                            }}
                            className={`min-w-[150px] flex-1 rounded-lg px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                              isCorrect
                                ? 'border border-moss/50 bg-moss/10 text-ink font-medium'
                                : isSelected
                                  ? 'border-2 border-seal bg-paper text-muted shadow-[0_0_0_4px_var(--glow)]'
                                  : 'border border-dashed border-line-strong bg-paper text-faint'
                            } ${shaking === q.id ? 'animate-shake' : ''}`}
                          >
                            <span className="flex items-center justify-between gap-2">
                              {isCorrect ? (
                                <>
                                  <span>{val}</span>
                                  <CheckCircle2 size={14} className="shrink-0 text-moss" />
                                </>
                              ) : (
                                <span className={isSelected ? 'text-seal font-medium' : ''}>
                                  {isSelected ? d.selectedHint : `${fmt(d.blankLabel, { n: idx + 1 })} · ____`}
                                </span>
                              )}
                            </span>
                          </button>

                          {missCount > 0 ? (
                            <span className="rounded-full bg-seal/10 px-2 py-0.5 font-mono text-[10px] text-seal">
                              {fmt(d.missesLabel, { n: missCount })}
                            </span>
                          ) : null}
                        </div>

                        {showAnswer ? (
                          <div className="mt-2 text-[11px] font-medium text-ochre">
                            {d.revealPrefix}
                            {answers[q.id]}
                          </div>
                        ) : null}

                        {manualFor === q.id ? (
                          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-sunken/70 p-2.5">
                            <input
                              type="text"
                              autoFocus
                              value={manualText}
                              onChange={(e) => setManualText(e.target.value)}
                              placeholder={d.manualPrompt}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  applyAnswer(q.id, manualText)
                                  setManualFor(null)
                                }
                              }}
                              className="min-w-[140px] flex-1 rounded-md border border-line bg-paper px-2.5 py-1.5 text-xs text-ink outline-none focus:border-seal"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                applyAnswer(q.id, manualText)
                                setManualFor(null)
                              }}
                              className="rounded-md bg-seal px-3 py-1.5 text-xs text-seal-on cursor-pointer"
                            >
                              OK
                            </button>
                          </div>
                        ) : null}
                      </div>
                    )
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-faint">{d.doubleClickHint}</span>
                  {feedback ? (
                    <span
                      className={
                        feedback.kind === 'ok' ? 'font-medium text-moss' : feedback.kind === 'wrong' ? 'font-medium text-seal' : 'text-muted'
                      }
                    >
                      {feedback.text}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Material preview */}
              <div className="rounded-2xl border border-line bg-elevated p-5 sm:p-6 flex flex-col">
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <FileCheck2 size={16} className="text-seal" />
                    {d.materialTitle}
                  </h4>
                </div>

                <p className="mt-4 text-[11px] leading-relaxed text-faint">{d.materialIntro}</p>

                <div className="mt-4 flex-1 rounded-xl border border-line bg-paper/80 p-5 text-[14px] leading-[2.3] text-ink">
                  {(d.materialSegments as Segment[]).map((seg, i) => {
                    if (seg.kind === 'plain') {
                      return (
                        <span key={i} className="mx-1 inline-block rounded bg-sunken px-1.5 font-mono text-[0.85em] text-seal">
                          {seg.text.replace(/^formula:/, '')}
                        </span>
                      )
                    }
                    if (seg.id || seg.kind === 'distractor') {
                      const isUsedAnswer = !!seg.id && filled[seg.id] === seg.text
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleHighlightClick(seg)}
                          className={`breathe-highlight mx-0.5 rounded-md px-1.5 py-0.5 font-medium underline decoration-dotted underline-offset-4 transition-all cursor-pointer hover:scale-[1.02] hover:underline-offset-2 ${
                            isUsedAnswer ? 'ring-1 ring-moss/60 text-moss' : 'text-ink hover:bg-seal/15 hover:text-seal'
                          }`}
                        >
                          {seg.text}
                        </button>
                      )
                    }
                    return <span key={i}>{seg.text}</span>
                  })}
                </div>

                <div className="mt-3 flex items-center gap-2 text-[10px] text-faint">
                  <span className="breathe-highlight inline-block h-2.5 w-2.5 rounded-full" />
                  <span>{locale === 'zh' ? '呼吸高亮 = 命中答案的原文片段（含干扰原文用于演示不匹配提示）' : 'Breathing highlight = verbatim candidate spans (with distractors to demo mismatch)'}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="closed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {d.closedFacts.map((f, i) => {
                const icons = [Monitor, Clock, FileCheck2, ShieldAlert]
                const Icon = icons[i] || ShieldAlert
                return (
                  <div key={f.title} className="rounded-2xl border border-line bg-elevated p-5">
                    <Icon size={20} className="text-seal" />
                    <h4 className="mt-3 text-sm font-semibold text-ink">{f.title}</h4>
                    <p className="mt-2 text-xs leading-relaxed text-muted">{f.body}</p>
                  </div>
                )
              })}
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-5 rounded-2xl border border-line bg-elevated p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <h4 className="font-display text-2xl text-ink">{d.handwritingTitle}</h4>
                  <ul className="mt-4 space-y-3">
                    {d.handwritingPoints.map((p, i) => {
                      const icons = [QrCode, ImageIcon, FileCheck2, ScanText]
                      const Icon = icons[i]
                      return (
                        <li key={p} className="flex items-start gap-3 text-xs leading-relaxed text-muted">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-seal/10 text-seal">
                            <Icon size={13} />
                          </span>
                          <span>{p}</span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-seal/10 px-3 py-1.5 text-xs font-medium text-seal">
                    <QrCode size={13} /> 手机扫码拍照
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sunken px-3 py-1.5 text-xs text-muted">
                    <ImageIcon size={13} /> 本地上传照片
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-line bg-sunken/50 p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => setZoomExam(true)}
                  className="group relative block w-full overflow-hidden rounded-xl border border-line bg-paper text-left cursor-zoom-in"
                >
                  <img
                    src="/media/exam.png"
                    alt={d.closedTitle}
                    loading="lazy"
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                  <span className="absolute right-3 top-3 rounded-full bg-ink/75 px-3 py-1 text-[11px] text-paper backdrop-blur opacity-0 transition-opacity group-hover:opacity-100">
                    {locale === 'zh' ? '点击放大' : 'Click to enlarge'}
                  </span>
                </button>
                <p className="mt-3 text-xs text-muted">{d.screenshotCaption}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {zoomExam ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomExam(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md cursor-zoom-out"
          >
            <button
              type="button"
              onClick={() => setZoomExam(false)}
              className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <img src="/media/exam.png" alt={d.closedTitle} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
