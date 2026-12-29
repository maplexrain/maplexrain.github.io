import { GraduationCap, Presentation, SquarePen } from 'lucide-react'
import { useI18n } from '../i18n'
import { SectionHeader } from './ui/SectionHeader'
import { Rise } from './ui/motion'
import { CompoundLab } from './demos/CompoundLab'

export function RolesSection() {
  const { t } = useI18n()
  const icons = [<GraduationCap key="t" size={24} />, <SquarePen key="q" size={22} />, <Presentation key="d" size={23} />]

  return (
    <section id="helpers" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1120px] px-6">
        <SectionHeader title={t.roles.title} subtitle={t.roles.subtitle} />

        <div className="mt-16 grid gap-12 sm:grid-cols-3 sm:gap-8 lg:gap-12">
          {t.roles.items.map((role, i) => (
            <Rise key={role.name} delay={i * 0.1}>
              <div className="flex items-center gap-3">
                <span className="flex h-13 w-13 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                  {icons[i]}
                </span>
                <div>
                  <h3 className="text-[21px] leading-tight font-semibold text-ink-strong">{role.name}</h3>
                  <p className="mt-1 text-xs font-medium text-accent">{role.role}</p>
                </div>
              </div>
              <p className="mt-6 text-[18px] font-semibold text-ink-strong">「{role.quote}」</p>
              <p className="mt-2.5 text-[15.5px] leading-[1.85] text-muted">{role.desc}</p>
            </Rise>
          ))}
        </div>

        <Rise className="mt-20" delay={0.05}>
          <div className="paper-surface px-6 py-10 sm:px-12 sm:py-12">
            <CompoundLab />
          </div>
        </Rise>
      </div>
    </section>
  )
}
