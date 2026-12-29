import { useI18n } from '../i18n'
import { Rise } from './ui/motion'
import { SectionHeader } from './ui/SectionHeader'

export function HowItWorks() {
  const { t } = useI18n()

  return (
    <section id="how" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1120px] px-6">
        <SectionHeader title={t.steps.title} subtitle={t.steps.subtitle} />

        <div className="mt-16 grid gap-12 sm:grid-cols-3 sm:gap-10 lg:gap-14">
          {t.steps.items.map((item, i) => (
            <Rise key={item.title} delay={i * 0.1}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-panel text-lg font-bold text-accent shadow-[0_12px_24px_-16px_rgba(46,42,37,0.3)]">
                {i + 1}
              </div>
              <h3 className="mt-6 text-[21px] font-semibold tracking-[-0.01em] text-ink-strong">{item.title}</h3>
              <p className="mt-3 text-[15.5px] leading-[1.85] text-muted">{item.desc}</p>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  )
}
