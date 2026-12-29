import { ArrowUp } from 'lucide-react'
import { useI18n } from '../i18n'

export function Footer() {
  const { t } = useI18n()

  return (
    <footer className="relative z-10 mx-auto w-full max-w-[1240px] border-x border-line">
      <div className="flex flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <div>
          <div className="flex items-center gap-2.5">
            <img src="/media/logo.png" alt="" className="h-4 w-4" />
            <span className="mono-label text-ink">{t.footer.line}</span>
          </div>
          <p className="mt-2 text-[12px] text-muted">{t.footer.motto}</p>
          <p className="mt-1 text-[11px] text-faint">{t.footer.builtNote}</p>
        </div>

        <a
          href="#top"
          className="mono-label inline-flex items-center gap-2 self-start border border-line px-3 py-2 transition-colors hover:border-line-strong hover:text-ink sm:self-auto"
        >
          <ArrowUp size={12} />
          {t.footer.backTop}
        </a>
      </div>
    </footer>
  )
}
