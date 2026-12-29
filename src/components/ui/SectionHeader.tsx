import type { ReactNode } from 'react'
import { Rise } from './motion'

/** 极简章节头：一句大标题 + 最多两句大白话副标题，无编号、无框线、无技术标签 */
export function SectionHeader({
  title,
  subtitle,
  align = 'center',
  children,
}: {
  title: ReactNode
  subtitle?: string
  align?: 'center' | 'left'
  children?: ReactNode
}) {
  const centered = align === 'center'
  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl text-left'}>
      <Rise>
        <h2 className="text-[32px] leading-[1.2] font-semibold tracking-[-0.02em] text-balance text-ink-strong sm:text-[42px]">
          {title}
        </h2>
      </Rise>
      {subtitle && (
        <Rise delay={0.08}>
          <p className="mt-4 text-[17px] leading-[1.75] text-muted">{subtitle}</p>
        </Rise>
      )}
      {children}
    </div>
  )
}
