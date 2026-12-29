import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../../i18n'
import { EASE } from '../ui/motion'

type TermKey = 'w1' | 'w2'

/** 演示 1：点词就学 —— 第一次点现场写讲解，学过之后直接打开原笔记，不重复生成 */
export function ClickLearnDemo() {
  const { t } = useI18n()
  const d = t.clickLearn
  const [learned, setLearned] = useState<string[]>([])
  const [active, setActive] = useState<TermKey | null>(null)
  const [status, setStatus] = useState<'idle' | 'new' | 'existing'>('idle')

  const onLearn = (term: TermKey) => {
    setActive(term)
    if (learned.includes(term)) {
      setStatus('existing')
    } else {
      setLearned((prev) => [...prev, term])
      setStatus('new')
    }
  }

  const note = active ? d.notes[active] : null

  return (
    <div>
      <p className="text-[15px] text-muted">{d.hint}</p>

      <div className="mt-8">
        <h3 className="text-xl font-semibold text-ink-strong sm:text-[22px]">{d.lessonTitle}</h3>
        <p className="mt-5 text-[19px] leading-[2.05] text-ink sm:text-[21px]">
          {d.tokens.map((tok, i) => {
            if (!('term' in tok) || !tok.term) return <span key={i}>{tok.text}</span>
            const term = tok.term as TermKey
            const isLearned = learned.includes(term)
            return (
              <span key={i} className="inline">
                <button
                  type="button"
                  onClick={() => onLearn(term)}
                  className={`mx-0.5 cursor-pointer rounded-lg px-2 py-0.5 font-semibold transition-colors duration-200 ${
                    active === term ? 'bg-accent text-accent-ink' : 'bg-accent/10 text-accent-deep hover:bg-accent/20'
                  }`}
                  aria-pressed={isLearned}
                >
                  <span className="underline decoration-dotted decoration-1 underline-offset-4">{tok.text}</span>
                </button>
                {isLearned && (
                  <span className="mr-1 ml-0.5 inline-flex items-center gap-1 rounded-full bg-ok/12 px-2 py-0.5 align-middle text-[11px] font-semibold text-ok">
                    <span className="h-1.5 w-1.5 rounded-full bg-ok" />
                    {d.learnedBadge}
                  </span>
                )}
              </span>
            )
          })}
        </p>
      </div>

      <div className="mt-8 min-h-[24px]">
        {status !== 'idle' && (
          <p
            data-testid="learn-status"
            data-state={status}
            className="flex items-center gap-2 text-[14px] font-medium"
          >
            <span className={`h-2 w-2 rounded-full ${status === 'new' ? 'bg-accent' : 'bg-ok'}`} />
            <span className={status === 'new' ? 'text-accent-deep' : 'text-ok'}>
              {status === 'new' ? d.newNote : d.oldNote}
            </span>
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        {note && (
          <motion.div
            key={`${active}-${status}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="mt-5 rounded-[22px] bg-bg p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold tracking-wide text-accent">{d.tutorTag}</span>
              {status === 'existing' && (
                <span className="rounded-full bg-ok/10 px-2.5 py-0.5 text-[11px] font-semibold text-ok">
                  {d.learnedBadge}
                </span>
              )}
            </div>
            <p className="mt-2.5 text-[17px] font-semibold text-ink-strong">{note.title}</p>
            <p className="mt-2 text-[15.5px] leading-[1.85] text-muted">{note.body}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
