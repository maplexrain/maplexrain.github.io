import { ArrowUpRight, Download } from 'lucide-react'
import { useI18n } from '../i18n'
import { useGitHubRepo } from '../hooks/useGitHubRepo'
import { Fade, Magnetic, MaskLine } from './ui/motion'
import { HeroTopology } from './HeroTopology'

export function Hero() {
  const { t } = useI18n()
  const repo = useGitHubRepo()

  return (
    <section className="relative border-b border-line">
      <div className="spot px-5 pt-10 pb-12 sm:px-8 lg:px-12 lg:pt-14 lg:pb-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={repo.releaseUrl}
                title={t.hero.liveRelease}
                className="mono-label inline-flex items-center gap-2 border border-line px-2.5 py-1 text-ink transition-colors hover:border-accent"
              >
                <span className="h-1.5 w-1.5 bg-accent" />
                <span>{repo.tag}</span>
                {repo.stars != null && <span className="text-faint">★ {repo.stars}</span>}
              </a>
              <span className="mono-label border border-line px-2.5 py-1">{t.hero.versionMeta}</span>
            </div>

            <p className="mono-label mt-8 text-accent">{t.hero.eyebrow}</p>

            <h1 className="mt-4 font-display text-[40px] leading-[1.05] font-medium tracking-[-0.04em] sm:text-[58px] lg:text-[72px]">
              <MaskLine>{t.hero.titleA}</MaskLine>
              <MaskLine delay={0.09}>
                {t.hero.titleB}
                <span className="text-accent">{t.hero.titleAccent}</span>
              </MaskLine>
            </h1>

            <Fade delay={0.18}>
              <p className="mt-7 max-w-[54ch] text-[15px] leading-[1.8] text-muted sm:text-base">
                {t.hero.subtitle}
              </p>
            </Fade>

            <Fade delay={0.26} className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a
                  href={repo.downloadUrl}
                  className="inline-flex h-11 items-center gap-2.5 bg-accent px-5 text-sm font-medium text-accent-ink transition-transform duration-150 active:scale-[0.985]"
                >
                  <Download size={15} />
                  {t.hero.primaryCta}
                </a>
              </Magnetic>
              <a
                href="https://github.com/maplexrain/unyra"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex h-11 items-center gap-2 border border-line-strong px-5 text-sm text-ink transition-colors hover:border-ink"
              >
                {t.hero.secondaryCta}
                <ArrowUpRight
                  size={14}
                  className="text-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            </Fade>

            <dl className="mt-12 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
              {t.hero.facts.map((fact) => (
                <div key={fact.value} className="bg-bg p-4">
                  <dt className="font-display text-lg font-medium tracking-[-0.02em] text-ink">{fact.value}</dt>
                  <dd className="mt-1.5 text-[12px] leading-relaxed text-faint">{fact.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5">
            <HeroTopology />
          </div>
        </div>
      </div>

      {/* 能力索引：14 条真实能力，按编号平铺 */}
      <div className="border-t border-line">
        <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-7">
          {t.hero.marquee.map((item, i) => (
            <div
              key={item}
              className="group flex items-start gap-2.5 bg-bg px-4 py-3 transition-colors hover:bg-panel"
            >
              <span className="mono-label shrink-0 transition-colors group-hover:text-accent">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-[12px] leading-snug text-muted transition-colors group-hover:text-ink">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
