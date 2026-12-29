import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react'
import { ArrowUpRight, Download, Menu, Moon, Sun, X } from 'lucide-react'
import { useI18n } from '@/i18n'
import { useTheme } from '@/theme/ThemeProvider'
import { useGitHubRepo } from '@/hooks/useGitHubRepo'
import { Logo } from './ui/Logo'

const SECTION_IDS = ['why', 'showcase', 'local', 'gallery'] as const

export function Navbar() {
  const { t, locale, toggleLocale } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const repo = useGitHubRepo()
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState<string>('')
  const [menuOpen, setMenuOpen] = useState(false)

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-28% 0px -60% 0px', threshold: 0 },
    )
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  const navLinks = [
    { id: 'why', label: t.nav.why },
    { id: 'showcase', label: t.nav.showcase },
    { id: 'local', label: t.nav.local },
    { id: 'gallery', label: t.nav.gallery },
  ]

  const handleThemeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    toggleTheme({ x: e.clientX, y: e.clientY })
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full">
      <motion.div
        className="h-[2px] origin-left bg-seal"
        style={{ scaleX }}
        aria-hidden="true"
      />
      <div
        className={`transition-all duration-500 ${
          scrolled
            ? 'bg-glass backdrop-blur-xl border-b border-line shadow-[0_8px_30px_-18px_rgba(0,0,0,0.18)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#" aria-label={t.brand.name} className="shrink-0">
            <Logo />
          </a>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1 rounded-full border border-line bg-elevated/60 p-1 backdrop-blur">
            {navLinks.map((item) => {
              const isActive = active === item.id
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-full bg-paper ring-1 ring-line shadow-sm"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                </a>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={repo.releaseUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted hover:text-seal hover:border-seal/40 transition-colors"
              title={t.hero.liveRelease}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${repo.isLive ? 'bg-moss' : 'bg-ochre'}`} />
              v{repo.version}
            </a>

            <button
              type="button"
              onClick={toggleLocale}
              title={t.nav.switchLang}
              aria-label={t.nav.switchLang}
              className="inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-line bg-elevated/70 px-2.5 text-xs font-semibold text-ink hover:border-line-strong hover:bg-elevated transition-colors cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={locale}
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {locale === 'zh' ? 'EN' : '中文'}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={handleThemeClick}
              title={theme === 'light' ? t.nav.toDark : t.nav.toLight}
              aria-label={theme === 'light' ? t.nav.toDark : t.nav.toLight}
              className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-line bg-elevated/70 text-ink hover:border-line-strong hover:bg-elevated transition-colors cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="flex"
                >
                  {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
                </motion.span>
              </AnimatePresence>
            </button>

            <a
              href={repo.downloadUrl}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-medium text-paper hover:bg-seal hover:text-seal-on transition-colors"
            >
              <Download size={13} />
              <span>{t.nav.download}</span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-line bg-elevated text-ink cursor-pointer"
            >
              {menuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden mx-4 mt-2 rounded-2xl border border-line bg-elevated p-4 shadow-xl"
          >
            <div className="flex flex-col divide-y divide-line">
              {navLinks.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between py-3 text-sm font-medium text-ink"
                >
                  {item.label}
                  <ArrowUpRight size={14} className="text-faint" />
                </a>
              ))}
            </div>
            <a
              href={repo.downloadUrl}
              onClick={() => setMenuOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-seal px-4 py-2.5 text-sm font-medium text-seal-on"
            >
              <Download size={15} />
              {t.nav.downloadWindows}
            </a>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
