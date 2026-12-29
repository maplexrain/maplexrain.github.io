import { ArrowDown, Download, Network, ShieldCheck, Target } from 'lucide-react'
import { useI18n } from '../i18n'
import { useGitHubRepo } from '../hooks/useGitHubRepo'
import { RibbonLogo } from './brand/RibbonLogo'
import { Constellation } from './brand/Constellation'

export function Hero() {
  const { t } = useI18n()
  const { downloadUrl } = useGitHubRepo()
  const valueIcons = [<Target key="t" size={15} />, <Network key="n" size={15} />, <ShieldCheck key="s" size={15} />]

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-36 lg:pt-28 lg:pb-24">
      <div className="mx-auto grid max-w-[1180px] items-center gap-8 px-6 lg:grid-cols-[1.03fr_1fr]">
        <div className="text-center lg:text-left">
          <div className="flex justify-center lg:justify-start">
            <RibbonLogo />
          </div>

          <div className="mt-5 flex items-center justify-center gap-2.5 lg:justify-start">
            <span className="text-xl font-extrabold tracking-tight text-ink-strong sm:text-[22px]">Unyra</span>
            <span className="text-[10px] text-accent">◆</span>
            <span className="text-[11px] font-semibold tracking-[0.18em] text-faint uppercase">{t.hero.brandSub}</span>
          </div>

          <h1 className="mt-5 text-[40px] leading-[1.16] font-bold tracking-[-0.025em] text-ink-strong sm:text-[52px] lg:text-[54px]">
            <span className="block">{t.hero.titleA}</span>
            <span className="mt-1.5 block text-accent-deep">{t.hero.titleB}</span>
          </h1>

          <p className="mx-auto mt-6 max-w-md text-[16.5px] leading-[1.85] text-muted sm:text-[17.5px] lg:mx-0">
            {t.hero.sub}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <a href={downloadUrl} className="btn-ink">
              <Download size={18} />
              <span>{t.hero.downloadBtn}</span>
            </a>
            <a href="#how" className="btn-soft">
              <span>{t.hero.howBtn}</span>
              <ArrowDown size={16} />
            </a>
          </div>
          <p className="mt-4 text-xs text-faint">{t.hero.osNote}</p>

          <ul className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:justify-start">
            {t.hero.values.map((label, i) => (
              <li key={label} className="inline-flex items-center gap-2 text-[13px] font-medium text-muted">
                <span className="text-accent">{valueIcons[i]}</span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 lg:mt-0">
          <Constellation labels={t.hero.chips} />
          <p className="mt-3 flex items-center justify-center gap-2 text-xs text-faint lg:pl-16">
            <span aria-hidden="true">⌖</span>
            {t.hero.stageHint}
          </p>
        </div>
      </div>
    </section>
  )
}
