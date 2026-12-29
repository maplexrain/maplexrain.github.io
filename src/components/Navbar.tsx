import { useEffect, useState } from 'react'
import { Download, Menu, Moon, Sun, X } from 'lucide-react'
import { useI18n } from '../i18n'
import { useTheme } from '../theme/ThemeProvider'
import { useGitHubRepo } from '../hooks/useGitHubRepo'
import { LogoMark } from './brand/LogoMark'

export function Navbar() {
  const { t, toggleLocale } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const { downloadUrl } = useGitHubRepo()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { href: '#how', label: t.nav.how },
    { href: '#try', label: t.nav.tryIt },
    { href: '#helpers', label: t.nav.helpers },
    { href: '#gallery', label: t.nav.gallery },
  ]

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'bg-bg/85 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1180px] items-center justify-between px-6">
        <a
          href="#top"
          className="flex items-center gap-2.5 text-accent transition-opacity hover:opacity-80"
          aria-label="Unyra"
        >
          <LogoMark size={26} />
          <span className="text-[19px] font-extrabold tracking-[-0.03em] text-ink-strong">Unyra</span>
          <span className="hidden text-xs font-medium text-faint sm:inline">归一</span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[15px] font-medium text-muted transition-colors hover:text-ink-strong"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.nav.langLabel}
            className="hidden h-10 items-center justify-center rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-panel hover:text-ink-strong sm:inline-flex"
          >
            {t.nav.langText}
          </button>

          <button
            type="button"
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            aria-label={theme === 'dark' ? t.nav.toLight : t.nav.toDark}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel hover:text-ink-strong"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <a href={downloadUrl} className="btn-ink btn-ink--sm ml-1 hidden sm:inline-flex">
            <Download size={15} />
            <span>{t.nav.download}</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-strong hover:bg-panel lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mx-4 mb-4 rounded-[26px] bg-panel p-5 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.28)] lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="py-3.5 text-lg font-semibold text-ink-strong transition-colors hover:text-accent"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex items-center gap-3">
            <a href={downloadUrl} className="btn-ink flex-1" onClick={() => setOpen(false)}>
              <Download size={17} />
              <span>{t.nav.download}</span>
            </a>
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t.nav.langLabel}
              className="inline-flex h-[52px] items-center justify-center rounded-[15px] bg-bg-deep px-5 text-sm font-semibold text-ink-strong"
            >
              {t.nav.langText}
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
