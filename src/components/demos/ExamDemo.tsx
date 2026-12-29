import { useState } from 'react'
import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { useI18n } from '../../i18n'
import { EASE } from '../ui/motion'

/** 演示 04：双轨考试 —— 开卷「点空 → 点原文」可玩，闭卷规则与手写答卷 */
export function ExamDemo() {
  const { t } = useI18n()
  const d = t.examDemo
  const [mode, setMode] = useState<'open' | 'closed'>('open')
  const [filled, setFilled] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [misses, setMisses] = useState<Record<string, number>>({})
  const [message, setMessage] = useState<string | null>(null)
  const [shake, setShake] = useState(0)
  const [editing, setEditing] = useState<{ id: string; value: string } | null>(null)

  const done = Object.keys(filled).length
  const total = d.questions.length
  const answerOf = (id: string) => d.answers[id as keyof typeof d.answers]

  const reset = () => {
    setFilled({})
    setSelected(null)
    setMisses({})
    setMessage(null)
    setEditing(null)
  }

  const mismatch = (blankId: string) => {
    setMisses((prev) => ({ ...prev, [blankId]: (prev[blankId] ?? 0) + 1 }))
    setMessage(d.wrongMsg)
    setShake((s) => s + 1)
    setSelected(null)
  }

  const onSegment = (segmentId: string | null) => {
    if (!selected) {
      setMessage(d.clickBlankFirst)
      return
    }
    if (segmentId && segmentId === selected) {
      setFilled((prev) => ({ ...prev, [selected]: answerOf(selected) }))
      setSelected(null)
      setMessage(null)
    } else {
      mismatch(selected)
    }
  }

  const commitManual = () => {
    if (!editing) return
    const value = editing.value.trim()
    if (value === answerOf(editing.id)) {
      setFilled((prev) => ({ ...prev, [editing.id]: value }))
      setMessage(null)
    } else if (value) {
      mismatch(editing.id)
    }
    setEditing(null)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <div className="flex border border-line">
          {(['open', 'closed'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`px-3 py-1.5 text-[12px] transition-colors ${
                mode === key ? 'bg-panel text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {key === 'open' ? d.modeOpen : d.modeClosed}
            </button>
          ))}
        </div>

        {mode === 'open' && (
          <>
            <span className="mono-label ml-auto">{d.correctCount.replace('{done}', String(done)).replace('{total}', String(total))}</span>
            <button
              type="button"
              onClick={reset}
              className="mono-label inline-flex items-center gap-1.5 border border-line px-2 py-1 transition-colors hover:border-line-strong hover:text-ink"
            >
              <RotateCcw size={11} />
              {d.resetBtn}
            </button>
          </>
        )}
      </div>

      {mode === 'open' ? (
        <div className="grid lg:grid-cols-12">
          {/* 卷面 */}
          <div className="border-b border-line lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="border-b border-line px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] font-medium text-ink">{d.questionTitle}</p>
                <span className="mono-label shrink-0">{d.paperTag}</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-faint">{d.instruction}</p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                {d.openFacts.map((fact) => (
                  <span key={fact} className="mono-label">
                    · {fact}
                  </span>
                ))}
              </div>
            </div>

            <ol className="divide-y divide-line">
              {d.questions.map((question, i) => {
                const value = filled[question.id]
                const isSelected = selected === question.id
                const missCount = misses[question.id] ?? 0
                const isEditing = editing?.id === question.id
                return (
                  <li key={question.id} className="px-4 py-4">
                    <p className="text-[13px] leading-[1.9] text-ink">{question.prompt}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <span className="mono-label">{d.blankLabel.replace('{n}', String(i + 1))}</span>
                      {isEditing ? (
                        <input
                          autoFocus
                          value={editing.value}
                          onChange={(e) => setEditing({ id: question.id, value: e.target.value })}
                          onBlur={commitManual}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitManual()
                            if (e.key === 'Escape') setEditing(null)
                          }}
                          placeholder={d.manualPrompt}
                          className="h-8 w-64 border border-accent bg-transparent px-2 text-[13px] text-ink outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          aria-label={`${d.blankLabel.replace('{n}', String(i + 1))} ${value ?? ''}`}
                          onClick={() => {
                            if (value) return
                            setSelected(question.id)
                            setMessage(null)
                          }}
                          onDoubleClick={() => setEditing({ id: question.id, value: value ?? '' })}
                          className={`inline-flex h-8 min-w-[180px] items-center gap-2 border px-2.5 text-left text-[13px] transition-colors ${
                            value
                              ? 'border-ok text-ink'
                              : isSelected
                                ? 'border-accent bg-accent/10 text-accent'
                                : 'border-line-strong text-faint hover:border-ink hover:text-muted'
                          }`}
                        >
                          <span className="mono-label">{String(i + 1).padStart(2, '0')}</span>
                          <span className="truncate">{value ?? (isSelected ? d.selectedHint : '…')}</span>
                        </button>
                      )}
                      {missCount > 0 && (
                        <span className="mono-label text-warn">{d.missesLabel.replace('{n}', String(missCount))}</span>
                      )}
                    </div>
                    {missCount > 3 && (
                      <p className="mt-2 text-[12px] text-warn">
                        {d.revealPrefix}
                        {answerOf(question.id)}
                      </p>
                    )}
                  </li>
                )
              })}
            </ol>

            <div className="border-t border-line px-4 py-3">
              {message ? (
                <motion.p
                  key={shake}
                  initial={{ x: 0 }}
                  animate={{ x: [0, -6, 6, -4, 4, 0] }}
                  transition={{ duration: 0.32, ease: EASE }}
                  className="text-[12px] text-accent"
                >
                  {message}
                </motion.p>
              ) : (
                <p className="text-[12px] text-faint">{d.doubleClickHint}</p>
              )}
            </div>
          </div>

          {/* 资料 */}
          <div className="p-4 lg:col-span-5">
            <p className="text-[13px] font-medium text-ink">{d.materialTitle}</p>
            <p className="mt-2 text-[12px] leading-relaxed text-faint">{d.materialIntro}</p>
            <p className="mt-4 text-[14px] leading-[2.1] text-muted">
              {d.materialSegments.map((segment, i) => {
                const clickable = !!segment.id || segment.kind === 'distractor'
                if (segment.text.startsWith('formula:')) {
                  return (
                    <span key={i} className="font-mono text-[13px] text-ink">
                      {segment.text.slice(8)}
                    </span>
                  )
                }
                if (!clickable) return <span key={i}>{segment.text}</span>
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onSegment(segment.id ?? null)}
                    className="breathe mx-[1px] border-b border-accent bg-accent/10 px-1 text-ink transition-colors hover:bg-accent/25"
                  >
                    {segment.text}
                  </button>
                )
              })}
            </p>
          </div>
        </div>
      ) : (
        <div>
          <div className="grid gap-px bg-line sm:grid-cols-2">
            {d.closedFacts.map((fact, i) => (
              <div key={fact.title} className="bg-bg p-5">
                <span className="mono-label text-accent">{String(i + 1).padStart(2, '0')}</span>
                <p className="mt-3 text-sm font-medium text-ink">{fact.title}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">{fact.body}</p>
              </div>
            ))}
          </div>

          <div className="grid border-t border-line lg:grid-cols-12">
            <div className="border-b border-line p-5 lg:col-span-6 lg:border-r lg:border-b-0">
              <p className="text-sm font-medium text-ink">{d.handwritingTitle}</p>
              <ul className="mt-4 space-y-3">
                {d.handwritingPoints.map((point) => (
                  <li key={point} className="flex gap-3 text-[13px] leading-relaxed text-muted">
                    <span className="mt-2 h-px w-3 shrink-0 bg-accent" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <figure className="p-5 lg:col-span-6">
              <div className="border border-line">
                <img src="/media/exam.png" alt={d.screenshotCaption} className="w-full" loading="lazy" />
              </div>
              <figcaption className="mono-label mt-3">{d.screenshotCaption}</figcaption>
            </figure>
          </div>
        </div>
      )}
    </div>
  )
}
