import type { ReactNode } from 'react'
import { motion } from 'motion/react'

export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

/** 进入视口时柔和上浮显现（尊重减少动态效果） */
export function Rise({
  children,
  delay = 0,
  className = '',
  y = 22,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.75, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}
