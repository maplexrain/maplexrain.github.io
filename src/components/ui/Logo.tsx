import { useI18n } from '@/i18n'

interface LogoProps {
  compact?: boolean
}

export function Logo({ compact = false }: LogoProps) {
  const { t, locale } = useI18n()
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-elevated ring-1 ring-line shadow-sm">
        <img src="/media/logo.png" alt="Unyra logo" className="h-8 w-8 object-contain" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-semibold tracking-tight text-ink">
          {locale === 'zh' ? (
            <>
              <span className="font-display text-[21px] font-bold mr-1.5">归一</span>
              <span>Unyra</span>
            </>
          ) : (
            <span className="font-display text-[23px] tracking-normal">Unyra</span>
          )}
        </span>
        {!compact ? (
          <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-faint">
            {t.brand.tagline}
          </span>
        ) : null}
      </span>
    </span>
  )
}
