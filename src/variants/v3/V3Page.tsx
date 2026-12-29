import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Download, X } from 'lucide-react'
import './v3.css'
import { useVariantTheme } from '../../showcase/useVariantTheme'
import { useVariantText } from '../../showcase/copy'
import { useGitHubRepo } from '../../hooks/useGitHubRepo'
import { RibbonLogo } from '../../components/brand/RibbonLogo'
import { GeoPlanetIllustration, GeoTurtleBadge } from './GeoArt'
import { V3Demos } from './V3Demos'

const TURTLES = [
  { color: '#58cc02', dark: '#46a302' },
  { color: '#1cb0f6', dark: '#1490c7' },
  { color: '#e8442e', dark: '#b92d1b' },
]

const PADS = ['#fff3df', '#e6f6ff', '#ffeae5', '#edfaE3']

export function V3Page() {
  const t = useVariantText(3)
  const { downloadUrl } = useGitHubRepo()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [lightbox, setLightbox] = useState<number | null>(null)

  useVariantTheme('light', rootRef, `Unyra · ${t.hero.titleA}${t.hero.titleB}`)

  return (
    <div ref={rootRef} className="v3-root">
      {/* Rounded top bar */}
      <header className="mx-auto flex max-w-[1140px] items-center justify-between px-6 pt-7">
        <a href="/v3" className="flex items-center gap-2 text-[var(--v-ink)] no-underline">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#e8442e] text-lg font-black text-white">U</span>
          <span className="text-2xl font-black tracking-tight">unyra</span>
        </a>
        <div className="flex items-center gap-3">
          <a href="#v3-play" className="v3-btn v3-btn-soft v3-btn-sm v3-hide-mobile">
            {t.hero.secondary}
          </a>
          <a href={downloadUrl} className="v3-btn v3-btn-red v3-btn-sm">
            {t.nav.download}
          </a>
        </div>
      </header>

      {/* Hero 50/50 with geometric planet */}
      <section className="mx-auto max-w-[1140px] px-6 pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-8">
          <div>
            <div className="inline-block [&_.ribbon-logo]:![--ribbon-h:112px]">
              <RibbonLogo />
            </div>
            <h1 className="v3-h1 mt-7">
              <span className="block">{t.hero.titleA}</span>
              <span className="block text-[#e8442e]">{t.hero.titleB}</span>
            </h1>
            <p className="mt-6 max-w-md text-[17px] leading-[1.75] font-semibold text-[var(--v-muted)]">{t.hero.lead}</p>

            {/* Two stacked full-width pressable buttons (Duolingo signature) */}
            <div className="mt-9 flex max-w-[340px] flex-col gap-4">
              <a href={downloadUrl} className="v3-btn v3-btn-red w-full text-base">
                {t.hero.cta}
              </a>
              <a href="#v3-play" className="v3-btn v3-btn-soft w-full text-base">
                {t.hero.secondary}
              </a>
            </div>
            <p className="mt-5 text-xs font-bold tracking-wide text-[var(--v-faint)]">{t.hero.meta}</p>
          </div>

          <div className="mx-auto w-full max-w-[500px]">
            <GeoPlanetIllustration />
          </div>
        </div>
      </section>

      {/* Level path — 3 nodes zigzag */}
      <section id="v3-features" className="mx-auto max-w-[1100px] px-6 py-16 sm:py-24">
        <h2 className="text-center text-[32px] font-black text-[var(--v-ink)] sm:text-[42px]">{t.features.title}</h2>
        <p className="mt-3 text-center text-base font-bold text-[var(--v-muted)]">{t.features.sub}</p>

        <div className="relative mt-20 grid gap-14 sm:grid-cols-3 sm:gap-8">
          {/* Dotted connector on desktop */}
          <svg className="pointer-events-none absolute top-14 left-0 hidden w-full sm:block" height="60" viewBox="0 0 1000 60" fill="none" aria-hidden="true">
            <path d="M 170 30 Q 335 -10 500 30 T 830 30" stroke="#e3ddd3" strokeWidth="6" strokeDasharray="2 16" strokeLinecap="round" />
          </svg>

          {t.features.items.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: i * 0.12, type: 'spring', stiffness: 200, damping: 20 }}
              className={`relative flex flex-col items-center text-center ${i === 1 ? 'sm:-mt-8' : ''}`}
            >
              <div className={`v3-node v3-node-${i + 1} h-28 w-28 text-4xl`}>{i + 1}</div>
              <h3 className="mt-8 text-2xl font-black text-[var(--v-ink)]">{item.title}</h3>
              <p className="mt-3 max-w-[30ch] text-[15px] leading-relaxed font-semibold text-[var(--v-muted)]">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Playground */}
      <section id="v3-play" className="mx-auto max-w-[960px] px-6 py-12 sm:py-20">
        <div className="mb-10 text-center">
          <h2 className="text-[32px] font-black text-[var(--v-ink)] sm:text-[42px]">{t.play.title}</h2>
          <p className="mt-3 text-base font-bold text-[var(--v-muted)]">{t.play.sub}</p>
        </div>
        <V3Demos />
      </section>

      {/* Three geometric turtles */}
      <section id="v3-helpers" className="mx-auto max-w-[1100px] px-6 py-20 sm:py-28">
        <h2 className="text-center text-[32px] font-black text-[var(--v-ink)] sm:text-[42px]">{t.helpers.title}</h2>
        <p className="mt-3 text-center text-base font-bold text-[var(--v-muted)]">{t.helpers.sub}</p>

        <div className="mt-16 grid gap-12 sm:grid-cols-3">
          {t.helpers.items.map((item, i) => (
            <div key={item.name} className="flex flex-col items-center text-center">
              <GeoTurtleBadge color={TURTLES[i].color} dark={TURTLES[i].dark} size={112} />
              <h3 className="mt-5 text-2xl font-black text-[var(--v-ink)]">{item.name}</h3>
              <span
                className="mt-3 rounded-full px-3.5 py-1 text-xs font-black"
                style={{ background: `${TURTLES[i].color}1f`, color: i === 0 ? '#3f9600' : TURTLES[i].color }}
              >
                {item.role}
              </span>
              <p className="mt-4 max-w-[28ch] text-[15px] leading-relaxed font-semibold text-[var(--v-muted)]">{item.line}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Color-mat gallery (no card borders — color mats behind screenshots) */}
      <section id="v3-scenes" className="mx-auto max-w-[1140px] px-6 py-12 sm:py-20">
        <h2 className="text-center text-[32px] font-black text-[var(--v-ink)] sm:text-[42px]">{t.scenes.title}</h2>
        <p className="mt-3 text-center text-base font-bold text-[var(--v-muted)]">{t.scenes.sub}</p>

        <div className="mt-14 grid gap-8 sm:grid-cols-2">
          {t.scenes.items.map((item, i) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setLightbox(i)}
              className="v3-gallery-pad group cursor-pointer text-left"
              style={{ background: PADS[i] }}
            >
              <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_10px_24px_rgba(0,0,0,0.08)]">
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="px-2 pt-5 pb-1">
                <span className="text-xs font-black tracking-widest text-[#e8442e]">{item.tag}</span>
                <h3 className="mt-1 text-xl font-black text-[#2e2c2a]">{item.title}</h3>
                <p className="mt-1 text-sm font-bold text-[#6e6a64]">{item.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Foot wave download */}
      <footer className="mt-20">
        <div className="v3-footer-wave mx-auto max-w-[1400px] px-6 pt-20 pb-28 text-white sm:px-16">
          <div className="mx-auto max-w-[960px] text-center">
            <h2 className="text-[34px] leading-[1.2] font-black sm:text-[52px]">
              <span className="block">{t.download.titleA}</span>
              <span className="block">{t.download.titleB}</span>
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed font-bold text-white/90">{t.download.sub}</p>

            <div className="mx-auto mt-10 flex max-w-[360px] flex-col gap-4 sm:max-w-none sm:flex-row sm:justify-center">
              <a href={downloadUrl} className="v3-btn v3-btn-white text-base">
                <Download size={19} strokeWidth={2.6} />
                {t.download.cta}
              </a>
              <a
                href="https://github.com/maplexrain/unyra"
                target="_blank"
                rel="noreferrer"
                className="v3-btn inline-flex rounded-[16px] bg-white/18 px-7 py-4 text-white shadow-[0_5px_0_0_rgba(120,20,8,0.28)]"
              >
                {t.download.github}
              </a>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold text-white/85">
              <span>{t.download.keyTitle}</span>
              <a href="https://platform.deepseek.com/top_up" target="_blank" rel="noreferrer" className="rounded-full bg-white/15 px-3 py-1.5 text-white underline-offset-4 hover:underline">
                {t.download.topUp} ↗
              </a>
              <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer" className="rounded-full bg-white/15 px-3 py-1.5 text-white underline-offset-4 hover:underline">
                {t.download.keyGen} ↗
              </a>
            </div>

            <div className="mt-14 flex flex-wrap items-center justify-between gap-4 pt-8 text-xs font-bold text-white/80">
              <span>{t.footer.line}</span>
              <span>{t.footer.qq}</span>
              <a href="https://github.com/maplexrain/unyra/releases" target="_blank" rel="noreferrer" className="text-white">
                {t.download.all} ↗
              </a>
              <span>{t.footer.license}</span>
            </div>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4"
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
          >
            <button type="button" aria-label="Close" className="absolute top-5 right-5 rounded-full bg-white/20 p-3 text-white" onClick={() => setLightbox(null)}>
              <X size={20} />
            </button>
            <img src={t.scenes.items[lightbox].src} alt={t.scenes.items[lightbox].title} className="max-h-[86vh] max-w-full rounded-2xl object-contain" onClick={(e) => e.stopPropagation()} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
