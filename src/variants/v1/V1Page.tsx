import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDownRight, ArrowUpRight, Download, Moon, Sun, X } from 'lucide-react'
import './v1.css'
import { useI18n } from '../../i18n'
import { useTheme } from '../../theme/ThemeProvider'
import { useGitHubRepo } from '../../hooks/useGitHubRepo'
import { RibbonLogo } from '../../components/brand/RibbonLogo'
import { useVariantTheme } from '../../showcase/useVariantTheme'
import { useVariantText } from '../../showcase/copy'
import { useDemoData } from '../../showcase/demoData'
import { V1Demos } from './V1Demos'

function StampSeal() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg viewBox="0 0 120 120" className="v1-stamp" aria-hidden="true">
      <defs>
        <path id={`st-${id}`} d="M 60,60 m -43,0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="#c43b27" />
      <circle cx="60" cy="60" r="30" fill="none" stroke="#fff8f2" strokeWidth="0.8" opacity="0.7" />
      <text fill="#fff8f2" fontSize="9.6" fontWeight="600" letterSpacing="2.1" fontFamily="Fraunces, serif">
        <textPath href={`#st-${id}`} startOffset="0%">
          EXPLORE · UNDERSTAND · UNYRA ·
        </textPath>
      </text>
      <text x="60" y="68" textAnchor="middle" fill="#fff8f2" fontSize="26" fontStyle="italic" fontFamily="Fraunces, serif">
        Un
      </text>
    </svg>
  )
}

export function V1Page() {
  const t = useVariantText(1)
  const { locale, toggleLocale } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const { downloadUrl } = useGitHubRepo()
  const images = useDemoData().images
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [lightbox, setLightbox] = useState<number | null>(null)

  useVariantTheme('light', rootRef, locale === 'zh' ? '归一 Unyra — 不是看过，是真的懂了' : 'Unyra — Beyond reading. Until it clicks.')

  // 从教学文档等处带锚点回到首页时，等页面渲染完成后滚到对应区块
  useEffect(() => {
    const hash = window.location.hash
    if (!hash || hash === '#') return
    const id = decodeURIComponent(hash.slice(1))
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [])

  const navItems = [
    { href: '#v1-features', label: t.nav.features },
    { href: '#v1-play', label: t.nav.play },
    { href: '#v1-helpers', label: t.nav.helpers },
    { href: '#v1-scenes', label: t.nav.real },
    { href: '/docs', label: t.nav.docs ?? '使用教程' },
  ]

  const layoutClasses = [
    'lg:col-span-7',
    'lg:col-span-5 lg:mt-24',
    'lg:col-span-5 lg:-mt-6',
    'lg:col-span-7 lg:mt-12',
    'lg:col-span-7',
    'lg:col-span-5 lg:mt-20',
    'lg:col-span-10 lg:col-start-2',
  ]
  const ratioClasses = Array(7).fill('aspect-[16/9]')

  return (
    <div ref={rootRef} className="v1-root">
      {/* Editorial masthead */}
      <header className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="v1-topline flex items-center justify-between py-6">
          <a href="/" className="flex items-baseline gap-3 text-[var(--v-ink)] no-underline">
            <span className="font-['Fraunces',serif] text-[28px] font-semibold tracking-[-0.04em]">Unyra</span>
            <span className="v1-serif text-lg text-[var(--v-accent)]">归一</span>
          </a>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {navItems.map((l) =>
              l.href.startsWith('/') ? (
                <Link key={l.href} to={l.href} className="v1-nav-link">
                  {l.label}
                </Link>
              ) : (
                <a key={l.href} href={l.href} className="v1-nav-link">
                  {l.label}
                </a>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              className="cursor-pointer px-2 py-1 text-xs font-bold tracking-wider text-[var(--v-muted)] hover:text-[var(--v-ink)]"
            >
              {locale === 'zh' ? 'EN' : '中文'}
            </button>
            <button
              type="button"
              onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="cursor-pointer p-2 text-[var(--v-muted)] hover:text-[var(--v-ink)]"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <a
              href={downloadUrl}
              className="ml-2 hidden bg-[var(--v-ink)] px-4 py-2 text-xs font-semibold text-[var(--v-bg)] no-underline transition-colors hover:bg-[var(--v-accent)] hover:text-white sm:inline-block"
            >
              {t.nav.download} ↓
            </a>
          </div>
        </div>
      </header>

      {/* Hero — asymmetric magazine spread */}
      <section className="mx-auto max-w-[1280px] px-6 pt-8 pb-28 lg:px-10 lg:pt-12 lg:pb-36">
        <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5 relative z-10">
            <div className="v1-ribbon mb-7">
              <RibbonLogo />
            </div>

            <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.2em] text-[var(--v-accent)] uppercase">
              <span className="inline-block h-2 w-2 bg-[var(--v-accent)]" />
              {t.hero.kicker}
            </div>

            <h1 className={`v1-h1 mt-6 ${locale === 'zh' ? 'v1-h1-zh' : ''}`}>
              <span className="block">{t.hero.titleA}</span>
              <span className="v1-h1-accent block">{t.hero.titleB}</span>
            </h1>

            <p className="mt-6 max-w-[440px] text-[16px] leading-[1.85] text-[var(--v-muted)]">{t.hero.lead}</p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <a href={downloadUrl} className="v1-btn-ink">
                <Download size={16} />
                {t.hero.cta}
              </a>
              <a href="#v1-scenes" className="v1-btn-text">
                {t.hero.secondary}
                <ArrowDownRight size={17} />
              </a>
            </div>
            <p className="mt-5 text-xs tracking-wide text-[var(--v-faint)]">{t.hero.meta}</p>
          </div>

          <div className="lg:col-span-7">
            <div className="relative mx-auto max-w-[680px] pb-16 pr-2 pl-2 sm:pl-10">
              <div className="absolute -top-9 right-0 z-20 hidden sm:block lg:-right-3">
                <StampSeal />
              </div>
              <img
                src={images.doc}
                alt={locale === 'zh' ? '讲义阅读与划词批注：14 色标记、选词菜单与行内释义批注' : 'Lesson reading with 14 highlight colors, selection menu and inline meaning tip'}
                className="v1-shot-main relative z-10 aspect-[16/11.5] w-full object-cover object-top"
              />
              <div className="relative z-20 -mt-20 ml-0 w-[56%] sm:-ml-4 lg:ml-6">
                <img
                  src={images.map}
                  alt={locale === 'zh' ? '高等数学知识拓扑图：讲义节点与参考资料节点相连' : 'Calculus knowledge topology linking lessons and reference nodes'}
                  className="v1-shot-sub aspect-[16/11] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features — editorial numbers */}
      <section id="v1-features" className="border-t border-[var(--v-rule)] py-24 sm:py-32">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <h2 className="v1-serif text-[34px] leading-[1.25] font-medium lg:col-span-7 lg:text-[48px]">{t.features.title}</h2>
            <p className="text-[15px] text-[var(--v-muted)] lg:col-span-5 lg:text-right">{t.features.sub}</p>
          </div>

          <div className="mt-16 grid gap-12 sm:grid-cols-3 sm:gap-10 lg:gap-16">
            {t.features.items.map((item, i) => (
              <div key={item.title}>
                <div className="v1-num">0{i + 1}</div>
                <div className="mt-6 h-px w-12 bg-[var(--v-ink)]" />
                <h3 className="v1-feature-title mt-6">{item.title}</h3>
                <p className="mt-4 text-[15px] leading-[1.95] text-[var(--v-muted)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive spread — 桌面端原应用文档组件 */}
      <section id="v1-play" className="py-10 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--v-rule)] pt-12">
            <h2 className="v1-serif text-[34px] font-medium lg:text-[44px]">{t.play.title}</h2>
            <p className="max-w-lg text-sm leading-relaxed text-[var(--v-muted)]">{t.play.sub}</p>
          </div>
          <V1Demos />
        </div>
      </section>

      {/* Three helpers — outline letters */}
      <section id="v1-helpers" className="py-24 sm:py-32">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--v-rule)] pt-14">
            <h2 className="v1-serif text-[34px] font-medium lg:text-[44px]">{t.helpers.title}</h2>
            <p className="text-sm text-[var(--v-muted)]">{t.helpers.sub}</p>
          </div>

          <div className="mt-14 grid gap-14 sm:grid-cols-3 sm:gap-10">
            {t.helpers.items.map((item, i) => (
              <div key={item.name} className="flex flex-col items-start">
                <div className="v1-big-letter">{['T', 'Q', 'D'][i]}</div>
                <h3 className="v1-serif mt-7 text-[30px] font-medium">{item.name}</h3>
                <p className="mt-1 text-xs font-bold tracking-[0.16em] text-[var(--v-accent)]">{item.role}</p>
                <p className="mt-4 text-[15px] leading-[1.9] text-[var(--v-muted)]">{item.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Offset magazine gallery */}
      <section id="v1-scenes" className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <h2 className="v1-serif text-[34px] font-medium lg:text-[48px]">{t.scenes.title}</h2>
          <p className="mt-4 text-[15px] text-[var(--v-muted)]">{t.scenes.sub}</p>

          <div className="mt-14 grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-16">
            {t.scenes.items.map((item, i) => (
              <div key={item.src} className={layoutClasses[i]}>
                <button type="button" className="v1-gallery-card" onClick={() => setLightbox(i)}>
                  <img src={item.src} alt={item.title} loading="lazy" className={ratioClasses[i]} />
                  <div className="mt-5 flex items-baseline gap-4 border-t border-[var(--v-rule)] pt-4">
                    <span className="shrink-0 whitespace-nowrap font-mono text-xs text-[var(--v-accent)]">0{i + 1} / {item.tag}</span>
                    <div className="min-w-0">
                      <h3 className="v1-serif text-2xl font-medium">{item.title}</h3>
                      <p className="mt-1.5 text-sm text-[var(--v-muted)]">{item.desc}</p>
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Local ownership */}
      <section className="py-20">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <div className="grid gap-10 border-t border-[var(--v-rule)] pt-14 sm:grid-cols-3 sm:gap-12">
            {t.own.items.map((item) => (
              <div key={item.title}>
                <h3 className="v1-serif text-xl font-medium text-[var(--v-accent)]">{item.title}</h3>
                <p className="mt-3 text-sm leading-[1.9] text-[var(--v-muted)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full-bleed vermilion closing band */}
      <section id="v1-download" className="v1-red-band mt-10 py-24 sm:py-32">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <h2 className="v1-serif text-[40px] leading-[1.2] font-medium sm:text-[64px]">
            <span className="block">{t.download.titleA}</span>
            <span className="mt-1 block font-['Fraunces',serif] italic font-normal">{t.download.titleB}</span>
          </h2>
          <p className="mt-6 max-w-xl text-[16px] leading-[1.85] text-white/85">{t.download.sub}</p>

          <div className="mt-10 flex flex-wrap items-center gap-7">
            <a href={downloadUrl} className="v1-btn-paper">
              <Download size={18} />
              {t.download.cta}
            </a>
            <a
              href="https://github.com/maplexrain/unyra"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-white underline underline-offset-8"
            >
              {t.download.github}
              <ArrowUpRight size={16} />
            </a>
          </div>

          <div className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/25 pt-8 text-xs text-white/85">
            <span>{t.download.keyTitle}</span>
            <a href="https://platform.deepseek.com/top_up" target="_blank" rel="noreferrer" className="font-semibold text-white underline underline-offset-4">
              {t.download.topUp} ↗
            </a>
            <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer" className="font-semibold text-white underline underline-offset-4">
              {t.download.keyGen} ↗
            </a>
            <a href="https://github.com/maplexrain/unyra/releases" target="_blank" rel="noreferrer" className="ml-auto underline underline-offset-4">
              {t.download.all}
            </a>
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-[1280px] px-6 pt-10 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--v-muted)]">
          <span>{t.footer.line}</span>
          <div className="flex flex-wrap items-center gap-6">
            <a href="https://space.bilibili.com/234503788" target="_blank" rel="noreferrer" className="hover:text-[var(--v-ink)]">
              Bilibili
            </a>
            <span>{t.footer.qq}</span>
            <span>{t.footer.license}</span>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/92 p-4 sm:p-12"
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              aria-label="Close"
              className="absolute top-5 right-5 rounded-full bg-white/10 p-3 text-white"
              onClick={() => setLightbox(null)}
            >
              <X size={20} />
            </button>
            <img
              src={t.scenes.items[lightbox].src}
              alt={t.scenes.items[lightbox].title}
              className="max-h-[86vh] max-w-full rounded-sm object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
