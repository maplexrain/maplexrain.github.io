import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import './v4.css'
import { useVariantTheme } from '../../showcase/useVariantTheme'
import { useVariantText } from '../../showcase/copy'
import { useI18n } from '../../i18n'
import { useGitHubRepo } from '../../hooks/useGitHubRepo'
import { RibbonLogo } from '../../components/brand/RibbonLogo'
import { VermilionSeal, InkBrushLine } from './Seal'
import { V4Demos } from './V4Demos'

const CN_NUM = ['壹', '贰', '叁']

export function V4Page() {
  const t = useVariantText(4)
  const { locale } = useI18n()
  const { downloadUrl } = useGitHubRepo()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [lightbox, setLightbox] = useState<number | null>(null)

  useVariantTheme('light', rootRef, `归一 · ${t.hero.verticalMain || 'Unyra'}`)

  return (
    <div ref={rootRef} className="v4-root">
      <div className="v4-grain" aria-hidden="true" />

      {/* Bare top bar */}
      <header className="mx-auto flex max-w-[1260px] items-start justify-between px-8 pt-9 sm:px-14 sm:pt-12">
        <div className="flex items-center gap-4">
          <VermilionSeal size={38} delay={0.2} />
          <span className="font-song text-sm tracking-[0.4em]" style={{ color: 'var(--v-ink-60)' }}>
            Unyra
          </span>
        </div>
        <nav className="flex items-center gap-6 sm:gap-10" aria-label="V4 nav">
          <a href="#v4-way" className="v4-nav-link hidden sm:inline">
            {t.nav.features}
          </a>
          <a href="#v4-try" className="v4-nav-link hidden sm:inline">
            {t.nav.play}
          </a>
          <a href="#v4-scenes" className="v4-nav-link hidden md:inline">
            {t.nav.real}
          </a>
          <a href="#v4-download" className="v4-nav-link" style={{ color: 'var(--v-accent)' }}>
            {t.nav.download}
          </a>
        </nav>
      </header>

      {/* Hero — negative space, vermilion ribbon line, staggered Song type, vertical scroll */}
      <section className="mx-auto max-w-[1260px] px-8 pt-14 pb-28 sm:px-14 sm:pt-20 sm:pb-44">
        <div className="grid grid-cols-12 items-start">
          <div className="col-span-12 lg:col-span-7">
            {/* Small cinnabar ribbon logo swimming in */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
              className="v4-ribbon-wrap inline-flex items-center gap-5"
            >
              <RibbonLogo />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="v4-h1 mt-12">
                <span className="block">{t.hero.titleA}</span>
                <span className="block pl-8 sm:pl-16">{t.hero.titleB}</span>
              </h1>

              <InkBrushLine className="mt-6" />

              <p className="mt-10 max-w-md text-[15px] leading-[2.4] tracking-[0.12em]" style={{ color: 'var(--v-ink-60)' }}>
                {locale === 'zh' ? '问一句，学一点。让知识自己连成林。' : 'Ask. Learn. Watch ideas take root.'}
              </p>

              <div className="mt-14 flex flex-wrap items-center gap-10">
                <a href={downloadUrl} className="v4-seal-btn">
                  {t.hero.cta}
                </a>
                <a href="#v4-try" className="v4-text-link">
                  {t.hero.secondary}
                </a>
              </div>
              <p className="mt-8 text-[11px] tracking-[0.3em]" style={{ color: 'var(--v-ink-38)' }}>
                {t.hero.meta}
              </p>
            </motion.div>
          </div>

          {/* Vertical hanging scroll with落款印章 */}
          <div className="col-span-12 mt-24 flex justify-start lg:col-span-4 lg:col-start-9 lg:mt-4 lg:justify-end">
            <motion.div
              initial={{ opacity: 0, filter: 'blur(8px)', y: -16 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              transition={{ duration: 2.2, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-start"
            >
              <div className="v4-vertical relative flex flex-col items-start">
                <span className="v4-v-main">{t.hero.verticalMain || '归一'}</span>
                <span className="v4-v-sub">{t.hero.verticalSub || '探索式学习'}</span>
                <motion.span
                  initial={{ scale: 1.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 2.6 }}
                  className="absolute h-4 w-4 rounded-[2px]"
                  style={{ background: 'var(--v-accent)', left: 4, bottom: -2 }}
                  aria-hidden="true"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 为学三步 — pure typography and air, zero cards */}
      <section id="v4-way" className="mx-auto max-w-[920px] px-8 py-24 sm:px-14 sm:py-40">
        <div className="text-center">
          <p className="v4-kicker">{locale === 'zh' ? '为学三步' : 'THREE STEPS'}</p>
          <h2 className="v4-h2 mt-6">{t.features.title}</h2>
        </div>

        <div className="mt-24 space-y-24 sm:space-y-32">
          {t.features.items.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-12 items-baseline gap-4"
            >
              <span className="col-span-2 font-song text-[28px] sm:col-span-1 sm:text-[34px]" style={{ color: 'var(--v-accent)', opacity: 0.85 }}>
                {CN_NUM[i]}
              </span>
              <div className="col-span-10 sm:col-span-11">
                <h3 className="font-song text-[22px] font-normal tracking-[0.2em] sm:text-[26px]" style={{ color: 'var(--v-ink)' }}>
                  {item.title}
                </h3>
                <p className="mt-5 max-w-xl text-[14.5px] leading-[2.3] tracking-[0.1em]" style={{ color: 'var(--v-ink-60)' }}>
                  {item.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 册页朱批 — interactive manuscript */}
      <section id="v4-try" className="mx-auto max-w-[820px] px-6 py-24 sm:px-10 sm:py-40">
        <div className="mb-20 text-center">
          <p className="v4-kicker">{locale === 'zh' ? '展卷一试' : 'TRY THE PAGE'}</p>
          <h2 className="v4-h2 mt-6">{t.play.title}</h2>
        </div>
        <V4Demos />
      </section>

      {/* 同行者 — three roles in bare Song type */}
      <section id="v4-helpers" className="mx-auto max-w-[860px] px-8 py-24 sm:px-14 sm:py-40">
        <div className="text-center">
          <p className="v4-kicker">{locale === 'zh' ? '三人同行' : 'COMPANIONS'}</p>
          <h2 className="v4-h2 mt-6">{t.helpers.title}</h2>
        </div>

        <div className="mt-24 space-y-16 sm:space-y-20">
          {t.helpers.items.map((item) => (
            <div key={item.name} className="grid grid-cols-12 items-baseline gap-4">
              <span className="col-span-12 font-song text-[24px] tracking-[0.22em] sm:col-span-3" style={{ color: 'var(--v-ink)' }}>
                {item.name}
              </span>
              <div className="col-span-12 sm:col-span-9">
                <p className="text-xs tracking-[0.3em]" style={{ color: 'var(--v-accent)' }}>
                  {item.role}
                </p>
                <p className="mt-3 text-[14.5px] leading-[2.2] tracking-[0.1em]" style={{ color: 'var(--v-ink-60)' }}>
                  {item.line}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 册页实录 — mounted leaves, staggered left and right */}
      <section id="v4-scenes" className="mx-auto max-w-[1180px] px-8 py-24 sm:px-14 sm:py-44">
        <div className="text-center">
          <p className="v4-kicker">{locale === 'zh' ? '册页实录' : 'REAL SCREENS'}</p>
          <h2 className="v4-h2 mt-6">{t.scenes.title}</h2>
        </div>

        <div className="mt-32 space-y-36 sm:space-y-56">
          {t.scenes.items.map((item, i) => {
            const left = i % 2 === 0
            return (
              <motion.figure
                key={item.src}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
                className={`m-0 w-full lg:w-[84%] ${left ? 'lg:mr-auto' : 'lg:ml-auto'}`}
              >
                <button
                  type="button"
                  onClick={() => setLightbox(i)}
                  className={`v4-mount block w-full cursor-pointer text-left ${left ? 'lg:-rotate-[0.4deg]' : 'lg:rotate-[0.4deg]'}`}
                >
                  <img src={item.src} alt={item.title} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
                </button>
                <figcaption className={`mt-8 flex flex-col gap-2 ${left ? 'pl-1' : 'sm:pl-16'}`}>
                  <span className="text-[11px] tracking-[0.36em]" style={{ color: 'var(--v-accent)' }}>
                    {item.tag}
                  </span>
                  <span className="font-song text-xl tracking-[0.18em]" style={{ color: 'var(--v-ink)' }}>
                    {item.title}
                  </span>
                  <span className="text-sm tracking-[0.08em]" style={{ color: 'var(--v-ink-60)' }}>
                    {item.desc}
                  </span>
                </figcaption>
              </motion.figure>
            )
          })}
        </div>
      </section>

      {/* 落款钤印 — download with stamping seal */}
      <section id="v4-download" className="mx-auto flex min-h-[72vh] max-w-[900px] flex-col items-center justify-center px-8 py-32 text-center sm:px-14">
        <div className="relative inline-flex items-start justify-center">
          <h2 className="font-song text-[30px] leading-[1.8] font-normal tracking-[0.22em] sm:text-[44px]" style={{ color: 'var(--v-ink)' }}>
            <span className="block">{t.download.titleA}</span>
            <span className="block">{t.download.titleB}</span>
          </h2>
          <div className="mt-4 ml-4 sm:ml-8 sm:mt-8">
            <VermilionSeal size={72} delay={0.45} stampInView />
          </div>
        </div>

        <p className="mt-12 max-w-md text-sm leading-[2.3] tracking-[0.14em]" style={{ color: 'var(--v-ink-60)' }}>
          {t.download.sub}
        </p>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-10">
          <a href={downloadUrl} className="v4-seal-btn">
            {t.download.cta}
          </a>
          <a href="https://github.com/maplexrain/unyra" target="_blank" rel="noreferrer" className="v4-text-link">
            GitHub
          </a>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[11px] tracking-[0.2em]" style={{ color: 'var(--v-ink-38)' }}>
          <span>{t.download.keyTitle}</span>
          <a href="https://platform.deepseek.com/top_up" target="_blank" rel="noreferrer" className="hover:text-[var(--v-accent)]" style={{ color: 'var(--v-ink-60)' }}>
            {t.download.topUp} ↗
          </a>
          <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer" className="hover:text-[var(--v-accent)]" style={{ color: 'var(--v-ink-60)' }}>
            {t.download.keyGen} ↗
          </a>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-6 px-8 pt-10 pb-32 text-[11px] tracking-[0.26em] sm:px-14" style={{ color: 'var(--v-ink-38)' }}>
        <span>{t.footer.line}</span>
        <span>{t.footer.qq}</span>
        <a href="https://github.com/maplexrain/unyra/releases" target="_blank" rel="noreferrer" style={{ color: 'inherit' }} className="no-underline hover:text-[var(--v-accent)]">
          {t.download.all}
        </a>
        <span>{t.footer.license}</span>
      </footer>

      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#14110e]/94 p-4 backdrop-blur-sm"
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
          >
            <button type="button" aria-label="Close" className="absolute top-5 right-5 bg-transparent p-3 text-white/80 hover:text-white" onClick={() => setLightbox(null)}>
              <X size={22} />
            </button>
            <img src={t.scenes.items[lightbox].src} alt={t.scenes.items[lightbox].title} className="max-h-[88vh] max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
