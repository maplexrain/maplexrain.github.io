import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, Download, Sparkles, X } from 'lucide-react'
import './v2.css'
import { useVariantTheme } from '../../showcase/useVariantTheme'
import { useVariantText } from '../../showcase/copy'
import { useDemoData } from '../../showcase/demoData'
import { useGitHubRepo } from '../../hooks/useGitHubRepo'
import { RibbonLogo } from '../../components/brand/RibbonLogo'
import { V2Demos } from './V2Demos'

export function V2Page() {
  const t = useVariantText(2)
  const { downloadUrl } = useGitHubRepo()
  const images = useDemoData().images
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [lightbox, setLightbox] = useState<number | null>(null)

  useVariantTheme('dark', rootRef, localeTitle(t))

  const nav = [
    { href: '#v2-features', label: t.nav.features },
    { href: '#v2-play', label: t.nav.play },
    { href: '#v2-helpers', label: t.nav.helpers },
    { href: '#v2-scenes', label: t.nav.real },
  ]

  return (
    <div ref={rootRef} className="v2-root pb-24">
      {/* Floating glass capsule nav */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4">
        <div className="v2-glass pointer-events-auto flex items-center gap-6 rounded-full px-5 py-2.5">
          <a href="/v2" className="flex items-center gap-2.5 text-[var(--v-ink)] no-underline">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b4a] shadow-[0_0_12px_#ff6b4a]" />
            <span className="font-['Fraunces',serif] text-lg font-semibold tracking-tight">Unyra</span>
          </a>
          <nav className="hidden items-center gap-6 md:flex" aria-label="V2 nav">
            {nav.map((l) => (
              <a key={l.href} href={l.href} className="text-xs font-medium text-[var(--v-muted)] no-underline transition-colors hover:text-[var(--v-ink)]">
                {l.label}
              </a>
            ))}
          </nav>
          <a
            href={downloadUrl}
            className="rounded-full bg-[#ff6b4a] px-4 py-1.5 text-xs font-semibold text-white no-underline transition-transform hover:scale-105"
          >
            {t.nav.download}
          </a>
        </div>
      </header>

      {/* Hero with prism beams */}
      <section className="relative overflow-hidden pt-24 pb-16 sm:pt-28">
        <div className="v2-beams" aria-hidden="true">
          <div className="v2-beam" style={{ top: '12%', height: 110, background: 'linear-gradient(90deg, transparent 8%, rgba(255,72,48,0.62) 32%, rgba(255,150,50,0.38) 54%, transparent 84%)', animationDuration: '17s' }} />
          <div className="v2-beam" style={{ top: '24%', height: 60, background: 'linear-gradient(90deg, transparent 15%, rgba(255,179,64,0.5) 40%, rgba(255,92,57,0.45) 60%, transparent 85%)', animationDuration: '21s', animationDelay: '-5s' }} />
          <div className="v2-beam" style={{ top: '30%', height: 130, background: 'linear-gradient(90deg, transparent 20%, rgba(168,107,255,0.38) 45%, rgba(76,201,240,0.34) 68%, transparent 92%)', animationDuration: '24s', animationDelay: '-9s' }} />
          <div className="v2-beam" style={{ top: '6%', height: 34, background: 'linear-gradient(90deg, transparent 22%, rgba(76,201,240,0.45) 50%, transparent 75%)', animationDuration: '19s', animationDelay: '-3s' }} />
          <div className="v2-beam" style={{ top: '42%', height: 40, background: 'linear-gradient(90deg, transparent 30%, rgba(255,99,146,0.4) 55%, transparent 80%)', animationDuration: '26s', animationDelay: '-11s' }} />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <div className="v2-logo-wrap mb-5">
            <div className="v2-logo-halo" />
            <RibbonLogo />
          </div>

          <h1 className="v2-h1">
            <span className="block">{t.hero.titleA}</span>
            <span className="v2-h1-grad">{t.hero.titleB}</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-[16.5px] leading-[1.8] text-[var(--v-muted)]">{t.hero.lead}</p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a href={downloadUrl} className="v2-btn-glow">
              <Download size={18} />
              {t.hero.cta}
            </a>
            <a href="#v2-play" className="v2-btn-glass">
              {t.hero.secondary}
              <ArrowDown size={16} />
            </a>
          </div>
          <p className="mt-5 text-xs tracking-wider text-[var(--v-faint)]">{t.hero.meta}</p>

          {/* Depth-of-field product trio */}
          <div className="v2-stage-3d mx-auto mt-14 flex max-w-[1120px] items-center justify-center lg:mt-16">
            <div className="v2-card-left hidden w-[28%] shrink-0 overflow-hidden rounded-[22px] lg:block lg:-mr-16" style={{ background: '#151a30' }}>
              <img src={images.map} alt={t.scenes.items[1].title} className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="v2-card-main relative z-10 w-full overflow-hidden rounded-[24px] lg:w-[54%]" style={{ background: '#151a30' }}>
              <img src={images.doc} alt={t.scenes.items[0].title} className="aspect-[16/11] w-full object-cover object-top" />
              <div className="v2-glass absolute right-4 bottom-4 rounded-full px-4 py-2 text-xs font-semibold text-white" style={{ background: 'rgba(18,20,38,0.72)' }}>
                ✦ {t.play.tabs.learn}
              </div>
            </div>
            <div className="v2-card-right hidden w-[28%] shrink-0 overflow-hidden rounded-[22px] lg:block lg:-ml-16" style={{ background: '#151a30' }}>
              <img src={images.class} alt={t.scenes.items[2].title} className="aspect-[4/3] w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Three features on luminous glass */}
      <section id="v2-features" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-[1120px] px-6">
          <h2 className="text-center text-[30px] font-medium tracking-tight text-[var(--v-ink)] sm:text-[42px]">{t.features.title}</h2>
          <p className="mt-4 text-center text-[15px] text-[var(--v-muted)]">{t.features.sub}</p>

          <div className="mt-14 grid gap-6 sm:grid-cols-3">
            {t.features.items.map((item, i) => {
              const bars = [
                'linear-gradient(90deg, #ff4f32, #ff8a50)',
                'linear-gradient(90deg, #ffb340, #ffe082)',
                'linear-gradient(90deg, #4cc9f0, #a77bff)',
              ]
              return (
                <div key={item.title} className="v2-glass p-8 sm:p-9">
                  <div className="h-1.5 w-12 rounded-full" style={{ background: bars[i] }} />
                  <h3 className="mt-7 text-xl font-semibold text-[var(--v-ink)]">{item.title}</h3>
                  <p className="mt-3 text-[14.5px] leading-[1.85] text-[var(--v-muted)]">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Light lab */}
      <section id="v2-play" className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-[980px] px-6">
          <div className="mb-10 text-center">
            <h2 className="text-[30px] font-medium tracking-tight text-[var(--v-ink)] sm:text-[42px]">{t.play.title}</h2>
            <p className="mt-4 text-[15px] text-[var(--v-muted)]">{t.play.sub}</p>
          </div>
          <V2Demos />
        </div>
      </section>

      {/* Three glass orbs */}
      <section id="v2-helpers" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-[1040px] px-6">
          <h2 className="text-center text-[30px] font-medium text-[var(--v-ink)] sm:text-[42px]">{t.helpers.title}</h2>
          <p className="mt-4 text-center text-[15px] text-[var(--v-muted)]">{t.helpers.sub}</p>

          <div className="mt-16 grid gap-12 sm:grid-cols-3">
            {t.helpers.items.map((item, i) => (
              <div key={item.name} className="text-center">
                <div className={`v2-orb mx-auto ${['v2-orb--t', 'v2-orb--q', 'v2-orb--d'][i]}`} />
                <h3 className="mt-7 text-2xl font-semibold text-[var(--v-ink)]">{item.name}</h3>
                <p className="mt-2 text-xs font-semibold tracking-widest text-[var(--v-accent)] uppercase">{item.role}</p>
                <p className="mx-auto mt-4 max-w-[28ch] text-sm leading-relaxed text-[var(--v-muted)]">{item.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery in glass frames */}
      <section id="v2-scenes" className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-[1120px] px-6">
          <h2 className="text-center text-[30px] font-medium text-[var(--v-ink)] sm:text-[42px]">{t.scenes.title}</h2>
          <p className="mt-4 text-center text-[15px] text-[var(--v-muted)]">{t.scenes.sub}</p>

          <div className="mt-14 grid gap-8 sm:grid-cols-2">
            {t.scenes.items.map((item, i) => (
              <button
                key={item.src}
                type="button"
                onClick={() => setLightbox(i)}
                className="v2-glass group cursor-pointer p-3 text-left transition-transform duration-300 hover:-translate-y-1.5 sm:p-4"
              >
                <div className="overflow-hidden rounded-[20px]">
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-baseline justify-between px-3 pt-5 pb-3">
                  <div>
                    <p className="text-[11px] font-semibold tracking-widest text-[var(--v-accent)] uppercase">{item.tag}</p>
                    <h3 className="mt-1.5 text-lg font-semibold text-[var(--v-ink)]">{item.title}</h3>
                  </div>
                  <span className="text-xs text-[var(--v-faint)] transition-colors group-hover:text-[var(--v-accent)]">↗</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Download in a glowing glass capsule */}
      <section id="v2-download" className="relative px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-[920px]">
          <div className="v2-glass relative overflow-hidden rounded-[44px] px-6 py-16 text-center sm:px-14">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-64"
              style={{ background: 'radial-gradient(ellipse 60% 100% at 50% 0%, rgba(255,92,57,0.24), transparent 70%)' }}
            />
            <div className="relative z-10">
              <Sparkles className="mx-auto mb-5 text-[#ff6b4a]" size={26} />
              <h2 className="text-[32px] leading-[1.25] font-medium text-[var(--v-ink)] sm:text-[50px]">
                <span className="block">{t.download.titleA}</span>
                <span className="v2-h1-grad font-['Fraunces',serif] italic font-normal">{t.download.titleB}</span>
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-[var(--v-muted)]">{t.download.sub}</p>

              <div className="mt-9 flex flex-wrap justify-center gap-4">
                <a href={downloadUrl} className="v2-btn-glow">
                  <Download size={18} />
                  {t.download.cta}
                </a>
                <a href="https://github.com/maplexrain/unyra" target="_blank" rel="noreferrer" className="v2-btn-glass">
                  {t.download.github}
                </a>
              </div>

              <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[var(--v-muted)]">
                <span>{t.download.keyTitle}</span>
                <a href="https://platform.deepseek.com/top_up" target="_blank" rel="noreferrer" className="font-semibold text-[var(--v-accent)]">
                  {t.download.topUp} ↗
                </a>
                <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer" className="font-semibold text-[var(--v-accent)]">
                  {t.download.keyGen} ↗
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--v-muted)]">
            <span>{t.footer.line}</span>
            <div className="flex items-center gap-6">
              <span>{t.footer.qq}</span>
              <a href="https://github.com/maplexrain/unyra/releases" target="_blank" rel="noreferrer" className="hover:text-[var(--v-ink)]">
                {t.download.all}
              </a>
              <span>{t.footer.license}</span>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4 backdrop-blur-lg"
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
          >
            <button type="button" aria-label="Close" className="absolute top-5 right-5 rounded-full bg-white/15 p-3 text-white" onClick={() => setLightbox(null)}>
              <X size={20} />
            </button>
            <img src={t.scenes.items[lightbox].src} alt={t.scenes.items[lightbox].title} className="max-h-[86vh] max-w-full rounded-2xl object-contain" onClick={(e) => e.stopPropagation()} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function localeTitle(t: { hero: { titleA: string; titleB: string } }) {
  return `Unyra — ${t.hero.titleA} ${t.hero.titleB}`
}
