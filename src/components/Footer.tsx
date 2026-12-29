import { ArrowUp } from 'lucide-react'
import { useI18n } from '@/i18n'
import { Logo } from './ui/Logo'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="border-t border-line bg-sunken/30 py-10">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
        <div>
          <Logo compact />
          <p className="mt-3 text-xs text-muted">{t.footer.motto}</p>
          <p className="mt-1 text-[11px] text-faint">{t.footer.builtNote}</p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-xs text-muted">
          <a href="https://github.com/maplexrain/unyra" target="_blank" rel="noreferrer" className="hover:text-seal transition-colors">
            GitHub
          </a>
          <a href="https://github.com/maplexrain/unyra/releases" target="_blank" rel="noreferrer" className="hover:text-seal transition-colors">
            Releases
          </a>
          <a href="https://github.com/maplexrain/unyra/issues" target="_blank" rel="noreferrer" className="hover:text-seal transition-colors">
            Issues
          </a>
          <a
            href="#"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated px-3 py-1.5 hover:border-seal/40 hover:text-ink transition-colors"
          >
            {t.footer.backTop}
            <ArrowUp size={12} />
          </a>
        </div>
      </div>
    </footer>
  )
}
