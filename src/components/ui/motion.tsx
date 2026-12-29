import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useInView } from 'motion/react'

/** 统一的缓动曲线：先快后稳，收尾干净 */
export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

/** 遮罩揭示：整行从裁切线下方滑出（标题专用） */
export function MaskLine({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <span className={`block overflow-hidden pb-[0.14em] -mb-[0.14em] ${className ?? ''}`}>
      <motion.span
        className="block"
        initial={{ y: '112%' }}
        whileInView={{ y: '0%' }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={{ duration: 0.95, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  )
}

/** 轻量淡入：位移 + 透明度，用于正文与图示 */
export function Fade({
  children,
  delay = 0,
  y = 14,
  className,
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** 发丝线从左向右画出 */
export function Hairline({ className = '', delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.div
      className={`h-px w-full origin-left bg-line ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: '-4% 0px' }}
      transition={{ duration: 1.1, delay, ease: EASE }}
    />
  )
}

/** 磁力按钮：指针靠近时元素被轻微吸附 */
export function Magnetic({
  children,
  className,
  strength = 0.26,
}: {
  children: ReactNode
  className?: string
  strength?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })

  return (
    <motion.div
      ref={ref}
      className={className}
      onPointerMove={(e) => {
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        setPos({
          x: (e.clientX - (rect.left + rect.width / 2)) * strength,
          y: (e.clientY - (rect.top + rect.height / 2)) * strength,
        })
      }}
      onPointerLeave={() => setPos({ x: 0, y: 0 })}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.4 }}
    >
      {children}
    </motion.div>
  )
}

const POOL = '▚▞░▒▓/\\|<>{}[]#*+=-_0123456789'
const isAscii = (text: string) => /^[\x20-\x7e]+$/.test(text)

/** 解码揭示：等宽标签从乱码收敛为原文（仅用于 ASCII 标签，中文直接显示） */
export function Scramble({
  text,
  className,
  duration = 780,
}: {
  text: string
  className?: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-15% 0px' })
  const [out, setOut] = useState(text)

  useEffect(() => {
    if (!inView || !isAscii(text)) {
      setOut(text)
      return
    }
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const revealed = Math.floor(p * text.length)
      let next = ''
      for (let i = 0; i < text.length; i += 1) {
        if (i < revealed || text[i] === ' ') next += text[i]
        else next += POOL[Math.floor(Math.random() * POOL.length)]
      }
      setOut(next)
      if (p < 1) raf = requestAnimationFrame(tick)
      else setOut(text)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, text, duration])

  return (
    <span ref={ref} className={className}>
      {out}
    </span>
  )
}
