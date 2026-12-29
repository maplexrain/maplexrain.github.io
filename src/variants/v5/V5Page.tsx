import { useRef } from 'react'
import { motion } from 'motion/react'
import './v5.css'
import { useVariantTheme } from '../../showcase/useVariantTheme'
import { useVariantText } from '../../showcase/copy'
import { useGitHubRepo } from '../../hooks/useGitHubRepo'
import { useI18n } from '../../i18n'
import { RibbonLogo } from '../../components/brand/RibbonLogo'
import { LogoMark } from '../../components/brand/LogoMark'
import { V5Theater } from './V5Theater'
import { V5Demos } from './V5Demos'

export function V5Page() {
  const t = useVariantText(5)
  const { locale } = useI18n()
  const { downloadUrl } = useGitHubRepo()
  const rootRef = useRef<HTMLDivElement | null>(null)

  useVariantTheme('dark', rootRef, `Unyra — ${t.hero.titleA} ${t.hero.titleB}`)

  return (
    <div ref={rootRef} className="v5-root">
      {/* Bare minimal header */}
      <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-[var(--v-bg)] via-[var(--v-bg)]/85 to-transparent">
        <div className="mx-auto flex max-w-[1080px] items-center justify-between px-6 py-5">
          <a href="/v5" className="text-[15px] font-semibold tracking-tight text-[var(--v-ink)] no-underline">
            Unyra
          </a>
          <nav className="flex items-center gap-6" aria-label="V5 nav">
            <a href="#v5-scenes" className="hidden text-xs text-[var(--v-muted)] no-underline transition-colors hover:text-[var(--v-ink)] sm:inline">
              {t.nav.real}
            </a>
            <a href="#v5-try" className="hidden text-xs text-[var(--v-muted)] no-underline transition-colors hover:text-[var(--v-ink)] sm:inline">
              {t.nav.play}
            </a>
            <a href={downloadUrl} className="rounded-full bg-[#e04832] px-3.5 py-1.5 text-xs font-medium text-white no-underline hover:bg-[#eb5641]">
              {t.nav.download}
            </a>
          </nav>
        </div>
      </header>

      {/* Cinema spotlight hero */}
      <section className="relative overflow-hidden px-6 pt-32 pb-28 text-center sm:pt-40 sm:pb-36">
        <div className="v5-spotlight" aria-hidden="true" />
        <div className="v5-cone" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-[960px]">
          {/* Floating ribbon + reflection */}
          <div className="v5-ribbon-size relative mx-auto mb-2 flex flex-col items-center">
            <div
              className="pointer-events-none absolute top-4 h-44 w-72 rounded-full blur-3xl"
              style={{ background: 'radial-gradient(circle, var(--v-halo) 0%, transparent 70%)' }}
              aria-hidden="true"
            />
            <RibbonLogo />
            <div className="v5-reflect" aria-hidden="true">
              <div className="v5-reflect-flip">
                <LogoMark size={164} />
              </div>
            </div>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className={`v5-h1 v5-metal ${locale === 'zh' ? 'v5-h1-zh' : ''}`}
          >
            <span className="block">{t.hero.titleA}</span>
            <span className="block">{t.hero.titleB}</span>
          </motion.h1>

          <p className="mx-auto mt-7 max-w-lg text-[17px] leading-[1.75] font-normal text-[var(--v-muted)] sm:text-[19px]">
            {t.hero.lead}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-8">
            <a href={downloadUrl} className="v5-btn-red">
              {t.hero.cta}
            </a>
            <a href="#v5-scenes" className="v5-link-chevron">
              {t.hero.secondary} ›
            </a>
          </div>
          <p className="mt-5 text-xs text-[var(--v-faint)]">{t.hero.meta}</p>
        </div>
      </section>

      {/* Three quiet statements, large type, zero boxes */}
      <section id="v5-features" className="mx-auto max-w-[1120px] px-6 py-24 sm:py-40">
        <div className="grid gap-16 sm:grid-cols-3 sm:gap-10">
          {t.features.items.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.8, delay: i * 0.1 }}
            >
              <span className="text-xs font-medium tracking-[0.2em] text-[#e04832]">0{i + 1}</span>
              <h2 className="mt-4 text-[26px] leading-[1.35] font-medium tracking-tight text-[var(--v-ink)] sm:text-[30px]">{item.title}</h2>
              <p className="mt-4 text-[14.5px] leading-[1.85] text-[var(--v-muted)]">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Sticky scroll-driven spotlight theater */}
      <V5Theater />

      {/* Inline compact playground */}
      <section id="v5-try" className="mx-auto max-w-[920px] px-6 py-32 sm:py-44">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-medium tracking-tight text-[var(--v-ink)] sm:text-5xl">{t.play.title}</h2>
          <p className="mt-4 text-[15px] text-[var(--v-muted)]">{t.play.sub}</p>
        </div>
        <V5Demos />
      </section>

      {/* Three roles — wide horizontal typography */}
      <section id="v5-helpers" className="mx-auto max-w-[1080px] px-6 py-24 sm:py-40">
        <h2 className="mb-20 text-3xl font-medium tracking-tight text-[var(--v-ink)] sm:text-5xl">{t.helpers.title}</h2>
        <div className="space-y-20 sm:space-y-28">
          {t.helpers.items.map((item) => (
            <div key={item.name} className="grid items-baseline gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <h3 className="text-3xl font-medium tracking-tight text-[var(--v-ink)] sm:text-5xl">{item.name}</h3>
                <p className="mt-2 text-xs tracking-wider text-[#e04832]">{item.role}</p>
              </div>
              <p className="text-lg leading-relaxed text-[var(--v-muted)] sm:col-span-7 sm:text-xl">{item.line}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Finale download */}
      <section id="v5-download" className="relative overflow-hidden px-6 pt-32 pb-40 text-center sm:pt-44">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[600px]"
          style={{ background: 'radial-gradient(ellipse 45% 50% at 50% 0%, var(--v-spot) 0%, transparent 75%)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-3xl">
          <h2 className="text-[36px] leading-[1.2] font-medium tracking-tight sm:text-[60px]">
            <span className="v5-metal block">{t.download.titleA}</span>
            <span className="v5-metal block">{t.download.titleB}</span>
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-[var(--v-muted)]">{t.download.sub}</p>

          <div className="mt-11 flex flex-wrap items-center justify-center gap-8">
            <a href={downloadUrl} className="v5-btn-red">
              {t.download.cta}
            </a>
            <a href="https://github.com/maplexrain/unyra" target="_blank" rel="noreferrer" className="v5-link-chevron">
              GitHub ›
            </a>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs text-[var(--v-faint)]">
            <span>{t.download.keyTitle}</span>
            <a href="https://platform.deepseek.com/top_up" target="_blank" rel="noreferrer" className="text-[var(--v-muted)] hover:text-[var(--v-accent)]">
              {t.download.topUp} ↗
            </a>
            <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer" className="text-[var(--v-muted)] hover:text-[var(--v-accent)]">
              {t.download.keyGen} ↗
            </a>
          </div>
        </div>

        <footer className="mx-auto mt-28 flex max-w-[1080px] flex-wrap items-center justify-between gap-4 text-xs text-[var(--v-faint)]">
          <span>{t.footer.line}</span>
          <span>{t.footer.qq}</span>
          <a href="https://github.com/maplexrain/unyra/releases" target="_blank" rel="noreferrer" className="text-[var(--v-muted)] no-underline hover:text-[var(--v-ink)]">
            {t.download.all}
          </a>
          <span>{t.footer.license}</span>
        </footer>
      </section>
    </div>
  )
}
