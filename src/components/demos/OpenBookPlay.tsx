import { useState } from 'react'
import { CheckCircle2, Lightbulb, RotateCcw, Smartphone } from 'lucide-react'
import { useI18n } from '../../i18n'

/** 演示 4：翻书考自己 —— 开卷「点空 → 点原文」点选作答；错满 3 次自动给出温和提示 */
export function OpenBookPlay() {
  const { t } = useI18n()
  const d = t.exam
  const [solved, setSolved] = useState(false)
  const [misses, setMisses] = useState(0)
  const [wrongId, setWrongId] = useState<string | null>(null)
  const [answer, setAnswer] = useState('')

  const choose = (id: string, text: string) => {
    if (solved) return
    if (id === 'answer') {
      setSolved(true)
      setAnswer(text)
      setWrongId(null)
    } else {
      const next = misses + 1
      setMisses(next)
      setWrongId(id)
      window.setTimeout(() => {
        setWrongId((cur) => (cur === id ? null : cur))
      }, 1200)
    }
  }

  const reset = () => {
    setSolved(false)
    setMisses(0)
    setWrongId(null)
    setAnswer('')
  }

  return (
    <div>
      <p className="text-[15px] text-muted">{d.hint}</p>

      <div className="mt-7 rounded-[22px] bg-bg p-6 sm:p-7">
        <p className="text-[19px] leading-[2] text-ink-strong sm:text-[20px]">
          {d.question}{' '}
          <button
            type="button"
            aria-label={solved ? answer : d.blankPlaceholder}
            onClick={() => {
              if (!solved) setAnswer('')
            }}
            className={`mx-1 inline-flex min-w-[112px] cursor-pointer items-center justify-center gap-1.5 rounded-t-xl px-3 py-0.5 font-semibold transition-colors ${
              solved ? 'bg-ok/12 text-ok' : 'bg-accent/8 text-accent-deep'
            }`}
            style={{ borderBottom: solved ? '2px solid var(--ok)' : '2px dotted var(--accent)' }}
          >
            {solved ? (
              <>
                <CheckCircle2 size={16} />
                {answer}
              </>
            ) : (
              d.blankPlaceholder
            )}
          </button>
        </p>
      </div>

      <div className="mt-8">
        <p className="text-xs font-medium text-faint">{d.docTitle}</p>
        <p className="mt-3 text-[17px] leading-[2.1] text-ink sm:text-[18px]">
          {d.segments.map((seg, i) => {
            if (!('id' in seg) || !seg.id) return <span key={i}>{seg.text}</span>
            const isWrong = wrongId === seg.id
            const isCorrect = solved && seg.id === 'answer'
            return (
              <button
                key={i}
                type="button"
                onClick={() => choose(seg.id as string, seg.text)}
                className={`mx-1 cursor-pointer rounded-lg px-2 py-0.5 font-medium transition-colors duration-200 ${
                  isCorrect
                    ? 'bg-ok/15 text-ok'
                    : isWrong
                      ? 'bg-accent/20 text-accent-deep'
                      : 'bg-bg-deep text-ink hover:bg-accent/15 hover:text-accent-deep'
                }`}
              >
                {seg.text}
              </button>
            )
          })}
        </p>
      </div>

      <div className="mt-6 min-h-[32px]">
        {solved ? (
          <p className="flex items-center gap-2 text-[15px] font-semibold text-ok" data-testid="exam-feedback" data-state="correct">
            <CheckCircle2 size={18} />
            {d.correct}
          </p>
        ) : misses > 0 ? (
          <div>
            <p className="text-[15px] font-medium text-accent-deep" data-testid="exam-feedback" data-state="wrong">
              {d.wrong}
            </p>
            {misses >= 3 && (
              <p className="mt-2 flex items-center gap-2 rounded-xl bg-warn/12 px-3.5 py-2 text-sm text-ink">
                <Lightbulb size={15} className="shrink-0 text-warn" />
                {d.hintText}
              </p>
            )}
          </div>
        ) : null}
      </div>

      {solved && (
        <button
          type="button"
          onClick={reset}
          className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-bg-deep px-4 py-2 text-sm font-semibold text-ink-strong hover:text-accent"
        >
          <RotateCcw size={14} />
          {d.retry}
        </button>
      )}

      <div className="mt-8 flex items-start gap-3 rounded-[20px] bg-bg p-5">
        <Smartphone size={20} className="mt-0.5 shrink-0 text-accent" />
        <p className="text-[14px] leading-[1.8] text-muted">{d.closedNote}</p>
      </div>
    </div>
  )
}
