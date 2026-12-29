import { useState } from 'react'
import { Check } from 'lucide-react'
import { PALETTES } from '../data/palettes'
import { useI18n } from '../i18n'

/** 14 套真实配色试色台：点色点，看同一张讲义在不同主题下的搭配 */
export function PalettePlayground() {
  const { t, locale } = useI18n()
  const d = t.palettes
  const [activeId, setActiveId] = useState(PALETTES[0].id)
  const current = PALETTES.find((p) => p.id === activeId) ?? PALETTES[0]
  const label = locale === 'zh' ? current.labelZh : current.labelEn

  return (
    <div className="mt-28">
      <h3 className="text-center text-[26px] font-semibold tracking-tight text-ink-strong sm:text-[32px]">{d.title}</h3>
      <p className="mt-3 text-center text-[15.5px] text-muted">{d.subtitle}</p>

      <div className="mx-auto mt-10 flex max-w-xl flex-wrap items-center justify-center gap-3">
        {PALETTES.map((p) => {
          const name = locale === 'zh' ? p.labelZh : p.labelEn
          const on = p.id === activeId
          return (
            <button
              key={p.id}
              type="button"
              aria-label={name}
              aria-pressed={on}
              onClick={() => setActiveId(p.id)}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-transform duration-200 ${
                on ? 'scale-110' : 'hover:scale-110'
              }`}
              style={{
                backgroundColor: p.accent,
                boxShadow: '0 6px 14px -6px rgba(0,0,0,0.32)',
              }}
            >
              {on && <Check size={17} strokeWidth={3} color={p.dark ? '#17150f' : '#ffffff'} />}
            </button>
          )
        })}
      </div>

      <p className="mt-5 text-center text-sm font-semibold text-ink-strong" data-testid="palette-name">
        {label}
      </p>

      <div
        className="mx-auto mt-5 max-w-[540px] rounded-[28px] p-6 shadow-[0_30px_60px_-36px_rgba(0,0,0,0.35)] transition-colors duration-500 sm:p-8"
        style={{ backgroundColor: current.paper }}
        data-testid="palette-preview"
      >
        <div className="rounded-[20px] p-6 transition-colors duration-500" style={{ backgroundColor: current.card }}>
          <span
            className="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
            style={{ color: current.accent, backgroundColor: current.deep }}
          >
            {d.sampleBadge}
          </span>
          <p className="mt-4 text-[22px] font-semibold" style={{ color: current.inkStrong }}>
            {d.sampleTitle}
          </p>
          <p className="mt-2.5 text-[15px] leading-relaxed" style={{ color: current.inkSoft }}>
            {d.sampleBody}
          </p>
          <div className="mt-6 h-1.5 w-16 rounded-full" style={{ backgroundColor: current.accent }} />
        </div>
      </div>
    </div>
  )
}
