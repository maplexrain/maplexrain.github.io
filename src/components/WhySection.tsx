import { useRef } from 'react'
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useI18n } from '../i18n'
import { SectionHeader } from './ui/SectionHeader'
import { EASE } from './ui/motion'

type Bubble = { role: string; text: string }

function SinkingBubble({ p, index, bubble }: { p: MotionValue<number>; index: number; bubble: Bubble }) {
  const start = 0.04 + index * 0.07
  const y = useTransform(p, [start, 0.48], [0, 190])
  const opacity = useTransform(p, [start, 0.44], [1, 0.1])
  const filter = useTransform(p, [start, 0.48], ['blur(0px)', 'blur(2px)'])

  const align = bubble.role === 'user' ? 'self-end' : 'self-start'
  const tone =
    bubble.role === 'user'
      ? 'border border-line-strong text-ink'
      : bubble.role === 'ghost'
        ? 'border border-dashed border-line-strong text-faint'
        : 'bg-panel text-muted'

  return (
    <motion.div style={{ y, opacity, filter }} className={`max-w-[78%] px-3.5 py-2.5 text-[13px] leading-relaxed ${align} ${tone}`}>
      {bubble.text}
    </motion.div>
  )
}

/** 状态 A：普通对话——上下文窗口被填满，旧消息沉底淡出 */
function ChatLayer({ p }: { p: MotionValue<number> }) {
  const { t } = useI18n()
  const fill = useTransform(p, [0, 0.46], ['0%', '100%'])
  const overflow = useTransform(p, [0.34, 0.42], [0, 1])
  const opacity = useTransform(p, [0.5, 0.6], [1, 0])
  const y = useTransform(p, [0.5, 0.62], [0, -36])

  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0 flex flex-col p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="mono-label">{t.why.chatTitle}</span>
        <span className="mono-label">{t.why.chatBadge}</span>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between">
          <span className="mono-label">CONTEXT WINDOW</span>
          <motion.span style={{ opacity: overflow }} className="mono-label text-accent">
            OVERFLOW
          </motion.span>
        </div>
        <div className="relative mt-2 h-px w-full bg-line">
          <motion.div style={{ width: fill }} className="absolute inset-y-0 left-0 bg-accent" />
        </div>
      </div>

      <div className="mt-7 flex flex-1 flex-col gap-3 overflow-hidden">
        {t.why.chatBubbles.map((bubble, i) => (
          <SinkingBubble key={i} p={p} index={i} bubble={bubble} />
        ))}
      </div>

      <ul className="mt-6 space-y-2 border-t border-line pt-4">
        {t.why.chatCons.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-faint">
            <span className="mt-1.5 h-px w-3 shrink-0 bg-line-strong" />
            {item}
          </li>
        ))}
      </ul>
    </motion.div>
  )
}

function SproutRow({ p, index, label }: { p: MotionValue<number>; index: number; label: string }) {
  const start = 0.58 + index * 0.045
  const opacity = useTransform(p, [start, start + 0.1], [0, 1])
  const x = useTransform(p, [start, start + 0.1], [-14, 0])
  const line = useTransform(p, [start - 0.03, start + 0.08], [0, 1])

  return (
    <motion.div style={{ opacity, x }} className="flex items-center gap-3 border-t border-line px-4 py-2.5">
      <motion.span style={{ scaleX: line }} className="h-px w-4 origin-left bg-accent" />
      <span className="h-1.5 w-1.5 shrink-0 bg-accent" />
      <span className="font-mono text-[12px] text-ink">{label}</span>
    </motion.div>
  )
}

/** 状态 B：归一——同样的内容落成持久拓扑，节点逐条写入磁盘 */
function TopologyLayer({ p }: { p: MotionValue<number> }) {
  const { t } = useI18n()
  const opacity = useTransform(p, [0.52, 0.64], [0, 1])

  return (
    <motion.div style={{ opacity }} className="absolute inset-0 flex flex-col p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="mono-label text-accent">{t.why.unyraTitle}</span>
        <span className="mono-label">{t.why.unyraBadge}</span>
      </div>

      <div className="mt-6 flex flex-1 items-center">
        <div className="w-full border border-line bg-bg">
          <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
            <span className="h-2 w-2 bg-accent" />
            <span className="text-sm text-ink">{t.why.unyraTree.root}</span>
          </div>
          <div className="px-4 py-2.5 text-[12px] text-faint">{t.why.unyraTree.route}</div>
          {t.why.unyraTree.items.map((item, i) => (
            <SproutRow key={item} p={p} index={i} label={item} />
          ))}
        </div>
      </div>

      <ul className="mt-6 space-y-2 border-t border-line pt-4">
        {t.why.unyraPros.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-muted">
            <span className="mt-1.5 h-px w-3 shrink-0 bg-accent" />
            {item}
          </li>
        ))}
      </ul>
    </motion.div>
  )
}

/** 01 · 为什么：桌面端滚动叙事（同一段内容从「沉底对话」变形为「持久拓扑」） */
export function WhySection() {
  const { t } = useI18n()
  const trackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.35 })
  const staticChat = useMotionValue(0.28)
  const staticTree = useMotionValue(1)
  const stateA = useTransform(p, [0.44, 0.56], [1, 0.32])
  const stateB = useTransform(p, [0.44, 0.56], [0.32, 1])
  const railFill = useTransform(p, [0, 1], ['0%', '100%'])

  return (
    <section id="why" className="border-b border-line">
      <div className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <SectionHeader
          index={t.why.index}
          kicker={t.why.kicker}
          lines={[t.why.titleA, t.why.titleB]}
          subtitle={t.why.subtitle}
        />
      </div>

      {/* 桌面：滚动叙事 */}
      <div ref={trackRef} className="relative hidden h-[260vh] border-t border-line lg:block">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-hidden">
          <div className="grid h-full grid-cols-12">
            <div className="col-span-5 flex flex-col justify-center border-r border-line p-10">
              <div className="relative">
                <div className="absolute top-0 bottom-0 left-0 w-px bg-line">
                  <motion.div style={{ height: railFill }} className="w-px bg-accent" />
                </div>
                <div className="space-y-10 pl-7">
                  <motion.div style={{ opacity: stateA }}>
                    <span className="mono-label">A · {t.why.chatBadge}</span>
                    <h3 className="mt-2 font-display text-xl font-medium text-ink">{t.why.chatTitle}</h3>
                    <ul className="mt-4 space-y-2.5">
                      {t.why.chatCons.map((item) => (
                        <li key={item} className="text-[13px] leading-relaxed text-muted">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </motion.div>

                  <motion.div style={{ opacity: stateB }}>
                    <span className="mono-label text-accent">B · {t.why.unyraBadge}</span>
                    <h3 className="mt-2 font-display text-xl font-medium text-ink">{t.why.unyraTitle}</h3>
                    <ul className="mt-4 space-y-2.5">
                      {t.why.unyraPros.map((item) => (
                        <li key={item} className="text-[13px] leading-relaxed text-muted">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </div>
              </div>
            </div>

            <div className="col-span-7 relative">
              <ChatLayer p={p} />
              <TopologyLayer p={p} />
            </div>
          </div>
        </div>
      </div>

      {/* 移动端：静态对照 */}
      <div className="border-t border-line lg:hidden">
        <div className="relative h-[560px] border-b border-line">
          <ChatLayer p={staticChat} />
        </div>
        <div className="relative h-[560px]">
          <TopologyLayer p={staticTree} />
        </div>
      </div>

      {/* 四根特性柱 */}
      <div className="grid grid-cols-1 gap-px border-t border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {t.why.pillars.map((pillar, i) => (
          <motion.div
            key={pillar.tag}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ duration: 0.7, delay: i * 0.07, ease: EASE }}
            className="spot bg-bg p-6"
          >
            <span className="mono-label text-accent">{pillar.tag}</span>
            <h3 className="mt-4 font-display text-lg font-medium text-ink">{pillar.title}</h3>
            <p className="mt-2.5 text-[13px] leading-[1.75] text-muted">{pillar.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
