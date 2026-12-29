import { LogoMark } from './brand/LogoMark'
import { useI18n } from '../i18n'

export function Footer() {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="relative z-10 py-12">
      <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-5 px-6 sm:flex-row">
        <div className="flex items-center gap-3 text-accent">
          <LogoMark size={20} />
          <span className="text-sm font-bold text-ink-strong">Unyra 归一</span>
          <span className="hidden text-xs text-faint md:inline">· {t.footer.tagline}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted">
          <a
            href="https://github.com/maplexrain/unyra"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-accent"
          >
            {t.footer.github}
          </a>
          <a
            href="https://space.bilibili.com/234503788"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-accent"
          >
            {t.footer.bilibili}
          </a>
          <span>{t.footer.qqGroup}</span>
          <span>
            © {year} Unyra · {t.footer.license}
          </span>
        </div>
      </div>
    </footer>
  )
}
