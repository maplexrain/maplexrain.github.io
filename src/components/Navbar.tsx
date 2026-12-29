import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Command, Download, Menu, Moon, Sun, X } from 'lucide-react'
import { useI18n } from '../i18n'
import { useTheme } from '../theme/ThemeProvider'
import { useGitHubRepo } from '../hooks/useGitHubRepo'
import { EASE } from './ui/motion'

const SECTIONS = [
  { id: 'why', index: '01', key: 'why' },
  { id: 'showcase', index: '02', key: 'showcase' },
  { id: 'local', index: '03', key: 'local' },
  { id: 'gallery', index: '04', key: 'gallery' },
] as const

export function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { t, locale, toggleLocale } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const repo = useGitHubRepo()
  const [active, setActive] = useState<string>('')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const nodes = SECTIONS.map((s) => document.getElementById(s.id)).filter((n): n is HTMLElement => !!n)
    if (!nodes.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) setActive(visible[0].target.id)
      },
      { rootMargin: '-40% 0px -50% 0px' },
    )
    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  const label = (key: (typeof SECTIONS)[number]['key']) => t.nav[key]

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-300 ${
        scrolled ? 'border-line bg-bg/80 backdrop-blur-md' : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 w-full max-w-[1240px] items-center gap-4 px-5 sm:px-8 lg:px-12">
        <a href="#top" className="group flex items-center gap-2.5">
          <img src="/media/logo.png" alt="" className="h-5 w-5" />
          <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-ink">Unyra</span>
          <span className="mono-label hidden sm:inline">{t.brand.short}</span>
        </a>

        <nav aria-label={t.brand.name} className="ml-6 hidden items-center gap-1 lg:flex">
          {SECTIONS.map((section) => {
            const on = active === section.id
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={`relative px-3 py-2 text-[13px] transition-colors ${
                  on ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                <span className="mono-label mr-2">{section.index}</span>
                {label(section.key)}
                {on && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-3 bottom-0.5 h-px bg-accent"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </a>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label={t.ui.cmd.hint}
            className="hidden h-8 items-center gap-2 border border-line px-2.5 text-muted transition-colors hover:border-line-strong hover:text-ink sm:inline-flex"
          >
            <Command size={12} />
            <span className="mono-label">K</span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.nav.switchLang}
            className="mono-label h-8 border border-line px-2.5 text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            {locale === 'zh' ? 'EN' : '中'}
          </button>

          <button
            type="button"
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            aria-label={theme === 'dark' ? t.nav.toLight : t.nav.toDark}
            className="flex h-8 w-8 items-center justify-center border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          <a
            href={repo.downloadUrl}
            className="hidden h-8 items-center gap-2 bg-accent px-3.5 text-[13px] font-medium text-accent-ink transition-transform duration-150 active:scale-[0.98] sm:inline-flex"
          >
            <Download size={13} />
            {t.nav.download}
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? t.nav.close : t.nav.menu}
            aria-expanded={menuOpen}
            className="flex h-8 w-8 items-center justify-center border border-line text-ink lg:hidden"
          >
            {menuOpen ? <X size={15} /> : <Menu size={15} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="overflow-hidden border-t border-line bg-bg lg:hidden"
          >
            <div className="px-5 py-3 sm:px-8">
              {SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 border-b border-line py-3 text-sm text-ink last:border-b-0"
                >
                  <span className="mono-label">{section.index}</span>
                  {label(section.key)}
                </a>
              ))}
              <a
                href={repo.downloadUrl}
                className="mt-3 mb-2 flex h-10 items-center justify-center gap-2 bg-accent text-sm font-medium text-accent-ink"
              >
                <Download size={14} />
                {t.nav.downloadWindows}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
