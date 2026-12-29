import { useId } from 'react'
import { motion } from 'motion/react'

interface SealProps {
  size?: number
  chars?: [string, string]
  delay?: number
  className?: string
  stampInView?: boolean
}

/** 斑驳肌理朱砂方印「归一」，弹簧落印 */
export function VermilionSeal({ size = 54, chars = ['归', '一'], delay = 0.35, className = '', stampInView = false }: SealProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const filterId = `seal-${uid}`

  const animProps = stampInView
    ? {
        initial: { scale: 1.9, rotate: -18, opacity: 0 },
        whileInView: { scale: 1, rotate: -5, opacity: 1 },
        viewport: { once: true, amount: 0.8 },
      }
    : {
        initial: { scale: 1.7, rotate: -15, opacity: 0 },
        animate: { scale: 1, rotate: -4, opacity: 1 },
      }

  return (
    <span className={`relative inline-flex shrink-0 select-none ${className}`} style={{ width: size, height: size }}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <motion.span
        {...animProps}
        transition={{ type: 'spring', stiffness: 290, damping: 15, mass: 0.9, delay }}
        style={{
          width: size,
          height: size,
          filter: `url(#${filterId})`,
          background: 'var(--v-accent)',
          color: 'var(--v-seal-paper)',
        }}
        className="relative flex flex-col items-center justify-center rounded-[2px] leading-none"
      >
        <span className="font-song font-bold" style={{ fontSize: size * 0.39, letterSpacing: 0, lineHeight: 1.04 }}>
          {chars[0]}
        </span>
        <span className="font-song font-bold" style={{ fontSize: size * 0.39, letterSpacing: 0, lineHeight: 1.08, marginTop: size * 0.04 }}>
          {chars[1]}
        </span>
        {/* 印泥漏白点 */}
        <span className="absolute rounded-full bg-[var(--v-seal-paper)] opacity-70" style={{ width: size * 0.045, height: size * 0.045, top: '18%', right: '16%' }} />
        <span className="absolute rounded-full bg-[var(--v-seal-paper)] opacity-60" style={{ width: size * 0.035, height: size * 0.035, bottom: '22%', left: '20%' }} />
      </motion.span>
    </span>
  )
}

/** 一笔淡墨线（SVG 手绘曲线缓缓写出） */
export function InkBrushLine({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 28" className={className} width="300" height="24" fill="none" aria-hidden="true">
      <motion.path
        d="M 4 16 C 58 8, 112 21, 168 13 C 222 6, 282 19, 352 9"
        stroke="var(--v-ink)"
        strokeOpacity="0.24"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 2.6, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  )
}
