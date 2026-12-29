import type { ReactNode } from 'react'
import { useI18n } from '@/i18n'
import { Reveal } from './Reveal'

interface SectionHeadingProps {
  index: string
  kicker: string
  titleA: string
  titleB?: string
  titleAccent?: string
  subtitle?: string
  align?: 'left' | 'center'
  breakAfterA?: boolean
  extra?: ReactNode
}

export function SectionHeading({
  index,
  kicker,
  titleA,
  titleB,
  titleAccent,
  subtitle,
  align = 'left',
  breakAfterA = false,
  extra,
}: SectionHeadingProps) {
  const { locale } = useI18n()
  const centered = align === 'center'
  const sep = locale === 'en' ? ' ' : ''

  return (
    <div className={`${centered ? 'text-center mx-auto items-center' : 'text-left'} max-w-4xl flex flex-col`}>
      <Reveal>
        <div
          className={`inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-seal ${
            centered ? 'justify-center' : ''
          }`}
        >
          <span className="inline-flex h-6 items-center rounded-full border border-seal/30 bg-seal/5 px-2.5 text-[10px]">
            {index}
          </span>
          <span>{kicker}</span>
          <span className="h-px w-10 bg-seal/35" />
        </div>
      </Reveal>
      <Reveal delay={0.06}>
        <h2 className="mt-6 font-display text-4xl leading-[1.18] tracking-tight text-ink sm:text-5xl lg:text-[54px]">
          {breakAfterA ? (
            <>
              <span className="block">{titleA}</span>
              <span className="block">
                {titleB ? <span>{titleB}{sep}</span> : null}
                {titleAccent ? <em className="italic text-seal font-serif">{titleAccent}</em> : null}
              </span>
            </>
          ) : (
            <>
              <span>
                {titleA}
                {titleB ? `${sep}${titleB}` : ''}
                {titleAccent ? sep : ''}
              </span>
              {titleAccent ? <em className="italic text-seal font-serif">{titleAccent}</em> : null}
            </>
          )}
        </h2>
      </Reveal>
      {subtitle ? (
        <Reveal delay={0.12}>
          <p className={`mt-5 text-base leading-relaxed text-muted sm:text-lg max-w-2xl ${centered ? 'mx-auto' : ''}`}>
            {subtitle}
          </p>
        </Reveal>
      ) : null}
      {extra ? <Reveal delay={0.16} className="mt-6">{extra}</Reveal> : null}
    </div>
  )
}
