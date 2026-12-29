import type { ReactNode } from 'react'
import { Fade, MaskLine, Scramble } from './motion'

interface SectionHeaderProps {
  index: string
  kicker: string
  lines: ReactNode[]
  subtitle: string
}

/** 统一的章节头：编号 + 标签 + 遮罩标题 + 右侧说明 */
export function SectionHeader({ index, kicker, lines, subtitle }: SectionHeaderProps) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <div className="flex items-center gap-3">
          <span className="mono-label text-accent">{index}</span>
          <span className="h-px w-10 bg-line-strong" />
          <Scramble text={kicker} className="mono-label" />
        </div>
        <h2 className="mt-6 font-display text-[32px] leading-[1.1] font-medium tracking-[-0.035em] sm:text-[42px] lg:text-[52px]">
          {lines.map((line, i) => (
            <MaskLine key={i} delay={i * 0.09}>
              {line}
            </MaskLine>
          ))}
        </h2>
      </div>
      <div className="lg:col-span-5 lg:pb-2">
        <Fade delay={0.15}>
          <p className="text-[15px] leading-[1.75] text-muted">{subtitle}</p>
        </Fade>
      </div>
    </div>
  )
}
