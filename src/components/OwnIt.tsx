import { FolderDown, HardDrive, Cpu } from 'lucide-react'
import { useI18n } from '../i18n'
import { SectionHeader } from './ui/SectionHeader'
import { Rise } from './ui/motion'

export function OwnIt() {
  const { t } = useI18n()
  const icons = [<HardDrive key="h" size={21} />, <Cpu key="c" size={21} />, <FolderDown key="f" size={21} />]

  return (
    <section className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-[1080px] px-6">
        <SectionHeader title={t.ownIt.title} subtitle={t.ownIt.subtitle} />

        <div className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-8">
          {t.ownIt.items.map((item, i) => (
            <Rise key={item.title} delay={i * 0.1} className="text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-panel text-accent shadow-[0_12px_24px_-16px_rgba(46,42,37,0.3)]">
                {icons[i]}
              </span>
              <h3 className="mt-5 text-[18px] font-semibold text-ink-strong">{item.title}</h3>
              <p className="mx-auto mt-2.5 max-w-[32ch] text-[14.5px] leading-[1.85] text-muted">{item.desc}</p>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  )
}
