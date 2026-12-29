import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import { useVariantText } from '../../showcase/copy'
import { useDemoData } from '../../showcase/demoData'

type TabId = 'learn' | 'ask' | 'mask' | 'exam'

export function V5Demos() {
  const t = useVariantText(5)
  const { locale } = useI18n()
  const [tab, setTab] = useState<TabId>('learn')
  const [active, setActive] = useState<'w1' | 'w2' | null>(null)
  const [askOpen, setAskOpen] = useState(false)
  const [coverage, setCoverage] = useState(40)
  const [peek, setPeek] = useState<number[]>([])
  const [examState, setExamState] = useState<'idle' | 'correct' | 'wrong'>('idle')

  const ld = useDemoData().learn
  const ad = useDemoData().ask
  const md = useDemoData().mask
  const qd = useDemoData().quiz

  const hidden = useMemo(() => {
    const keys = md.tokens.map((tk, i) => (tk.key ? i : -1)).filter((i) => i >= 0)
    const count = Math.max(1, Math.min(keys.length, Math.round((keys.length * coverage) / 100)))
    return new Set(keys.slice(0, count))
  }, [md.tokens, coverage])

  return (
    <div
      className="rounded-[28px] p-6 sm:p-10"
      style={{ background: 'var(--v-stage-bg)' }}
      data-testid="v5-lab"
      data-tab={tab}
    >
      <div className="flex flex-wrap justify-center gap-2">
        {(['learn', 'ask', 'mask', 'exam'] as TabId[]).map((id) => (
          <button
            key={id}
            type="button"
            data-active={tab === id}
            onClick={() => setTab(id)}
            className="v5-pill-tab"
          >
            {t.play.tabs[id]}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-2xl text-center">
        {tab === 'learn' && (
          <div>
            <p className="text-[19px] leading-[2.2]" style={{ color: 'var(--v-ink)' }}>
              {ld.tokens.map((tok, i) =>
                tok.term ? (
                  <button key={i} type="button" className="v5-pill-term" data-on={active === tok.term} onClick={() => setActive(tok.term!)}>
                    {tok.text}
                  </button>
                ) : (
                  <span key={i}>{tok.text}</span>
                ),
              )}
            </p>
            {active && (
              <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed" style={{ color: 'var(--v-muted)' }} data-testid="v5-learn-note">
                <span className="mr-2 font-semibold" style={{ color: '#e04832' }}>{ld.notes[active].title}</span>
                {ld.notes[active].body}
              </p>
            )}
          </div>
        )}

        {tab === 'ask' && (
          <div>
            <p className="text-[19px] leading-[2.2]" style={{ color: 'var(--v-ink)' }}>
              {ad.tokens.map((tok, i) =>
                tok.id ? (
                  <button key={i} type="button" className="v5-pill-term" data-on={askOpen} aria-label={ad.opp.label} onClick={() => setAskOpen(true)}>
                    {tok.text}
                  </button>
                ) : (
                  <span key={i}>{tok.text}</span>
                ),
              )}
            </p>
            {askOpen && (
              <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed" style={{ color: 'var(--v-muted)' }}>
                <span className="mr-2 font-semibold" style={{ color: '#e04832' }}>{ad.know}</span>
                {ad.opp.explain}
              </p>
            )}
          </div>
        )}

        {tab === 'mask' && (
          <div>
            <input
              type="range"
              min={20}
              max={80}
              value={coverage}
              aria-label={md.coverageLabel}
              onChange={(e) => setCoverage(Number(e.target.value))}
              className="w-40 accent-[#e04832]"
            />
            <p className="mt-6 text-[18px] leading-[2.2]" style={{ color: 'var(--v-ink)' }} data-testid="v5-mask-passage">
              {md.tokens.map((tok, i) =>
                hidden.has(i) ? (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPeek((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
                    className="mx-1 rounded-md bg-white/10 px-1.5 text-transparent transition-colors hover:text-inherit focus:text-inherit"
                    style={peek.includes(i) ? { background: 'rgba(224,72,50,0.2)', color: 'var(--v-ink)' } : undefined}
                    aria-label={tok.text}
                  >
                    {tok.text}
                  </button>
                ) : (
                  <span key={i}>{tok.text}</span>
                ),
              )}
            </p>
          </div>
        )}

        {tab === 'exam' && (
          <div>
            <p className="text-[17px]" style={{ color: 'var(--v-ink)' }}>{qd.question}</p>
            <p className="mt-5 text-[18px] leading-[2.2]" style={{ color: 'var(--v-ink)' }}>
              {qd.segments.map((seg, i) =>
                seg.id ? (
                  <button key={i} type="button" className="v5-pill-term" onClick={() => setExamState(seg.id === 'answer' ? 'correct' : 'wrong')}>
                    {seg.text}
                  </button>
                ) : (
                  <span key={i}>{seg.text}</span>
                ),
              )}
            </p>
            <p className="mt-4 text-xs" data-testid="v5-exam-feedback" data-state={examState} style={{ color: examState === 'correct' ? '#4ade80' : '#ff7d66' }}>
              {examState === 'correct' ? qd.correct : examState === 'wrong' ? qd.wrong : locale === 'zh' ? '点上面的原文片段作答' : 'Click a phrase above to answer'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
