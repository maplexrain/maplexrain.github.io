import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useI18n } from '../../i18n'
import { useVariantText } from '../../showcase/copy'

interface Spot {
  x: string
  y: string
  align?: 'left' | 'center' | 'right'
  zh: [string, string]
  en: [string, string]
}

const SPOTS: Spot[][] = [
  [
    {
      x: '26%',
      y: '26%',
      zh: ['点一个词，就地学会', '不用离开当前讲义，原笔记还在就直接打开。'],
      en: ['Learn a word in place', 'Stays on the page. Existing notes open instantly.'],
    },
    {
      x: '70%',
      y: '56%',
      align: 'right',
      zh: ['重点帮你排清楚了', '长文自动梳理层次，先看主干再看细节。'],
      en: ['Structure, already sorted', 'Scan the backbone first, then dive into detail.'],
    },
  ],
  [
    {
      x: '48%',
      y: '42%',
      zh: ['知识连成一张图', '点、线之间是知识的来龙去脉。'],
      en: ['Ideas, connected', 'See how every concept leads to the next.'],
    },
    {
      x: '64%',
      y: '68%',
      align: 'right',
      zh: ['点卡片就回到原文', '学过的讲义、做过的题，都在图上等你。'],
      en: ['Click back to any lesson', 'Notes and exercises live right on the map.'],
    },
  ],
  [
    {
      x: '50%',
      y: '45%',
      zh: ['像看动画一样学', '有旁白、有画面，枯燥的概念演给你看。'],
      en: ['Watch it come alive', 'Narration and visuals explain what words cannot.'],
    },
    {
      x: '52%',
      y: '90%',
      zh: ['字幕同步跟着讲', '速度随你调，听不懂随时退回重看。'],
      en: ['Subtitles, speed, replay', 'Slow down or rewind whenever you want.'],
    },
  ],
  [
    {
      x: '52%',
      y: '14%',
      zh: ['手机扫码拍答卷', '纸上手写的答案，拍照就能上传批改。'],
      en: ['Scan with your phone', 'Write on paper, snap a photo, get graded.'],
    },
    {
      x: '44%',
      y: '43%',
      zh: ['闭卷计时真演练', 'AI 导师出题也批改，指出你真正的薄弱点。'],
      en: ['Real closed-book drills', 'Timed exams graded by your AI tutor.'],
    },
  ],
]

const AMBIENT = [
  'linear-gradient(120deg, rgba(224,72,50,0.75), rgba(255,179,64,0.5))',
  'linear-gradient(120deg, rgba(76,140,255,0.7), rgba(167,123,255,0.5))',
  'linear-gradient(120deg, rgba(255,179,64,0.75), rgba(224,72,50,0.5))',
  'linear-gradient(120deg, rgba(76,201,240,0.65), rgba(76,175,80,0.5))',
]

export function V5Theater() {
  const t = useVariantText(5)
  const { locale } = useI18n()
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [idx, setIdx] = useState(0)
  const [openSpot, setOpenSpot] = useState<number | null>(null)

  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.min(SPOTS.length - 1, Math.max(0, Math.floor(v * SPOTS.length)))
    if (next !== idx) {
      setIdx(next)
      setOpenSpot(null)
    }
  })

  const jumpTo = (next: number) => {
    const el = wrapRef.current
    setIdx(next)
    setOpenSpot(null)
    if (!el) return
    const rect = el.getBoundingClientRect()
    const top = window.scrollY + rect.top
    const scrollable = el.offsetHeight - window.innerHeight
    const target = top + scrollable * ((next + 0.35) / SPOTS.length)
    window.scrollTo({ top: target, behavior: 'smooth' })
  }

  const current = t.scenes.items[idx]

  return (
    <section id="v5-scenes" ref={wrapRef} className="relative" style={{ height: '320vh' }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden px-4 sm:px-8">
        {/* Ambient header above screen */}
        <div className="mx-auto mb-6 flex w-full max-w-[1080px] flex-wrap items-end justify-between gap-4 sm:mb-8">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase" style={{ color: '#e04832' }}>
              {current.tag} · 0{idx + 1}
            </p>
            <AnimatePresence mode="wait">
              <motion.h3
                key={current.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="mt-2 text-2xl font-medium tracking-tight sm:text-4xl"
                style={{ color: 'var(--v-ink)' }}
              >
                {current.title}
              </motion.h3>
            </AnimatePresence>
          </div>
          <p className="max-w-xs text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--v-muted)' }}>
            {locale === 'zh' ? '点击画面中的光点，看看它在做什么' : 'Tap the glowing dots to explore'}
          </p>
        </div>

        {/* The cinema screen with Ambilight */}
        <div className="v5-screen-wrap mx-auto w-full max-w-[1080px]">
          <div className="v5-ambilight" style={{ background: AMBIENT[idx] }} />
          <div className="v5-screen aspect-[16/10] max-h-[64vh] w-full sm:aspect-[16/9]">
            <AnimatePresence mode="wait">
              <motion.img
                key={current.src}
                src={current.src}
                alt={current.title}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full object-cover object-top"
              />
            </AnimatePresence>

            {SPOTS[idx].map((spot, sIdx) => {
              const copy = locale === 'zh' ? spot.zh : spot.en
              const isOpen = openSpot === sIdx
              const leftSide = spot.align !== 'right'
              return (
                <div key={sIdx}>
                  <button
                    type="button"
                    className="v5-hotspot"
                    data-open={isOpen}
                    aria-label={copy[0]}
                    style={{ left: spot.x, top: spot.y }}
                    onClick={(e) => {
                      e.stopPropagation()
                      setOpenSpot(isOpen ? null : sIdx)
                    }}
                  >
                    <span />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: 6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 4 }}
                        transition={{ duration: 0.22 }}
                        className="v5-pop hidden sm:block"
                        style={{
                          left: leftSide ? `calc(${spot.x} + 22px)` : undefined,
                          right: !leftSide ? `calc(${100 - parseFloat(spot.x)}% + 22px)` : undefined,
                          top: `min(${spot.y}, 56%)`,
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <p className="text-sm font-semibold text-white">{copy[0]}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-white/70">{copy[1]}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>

          {/* Mobile tap hint popover (shown below screen instead of covering it) */}
          {openSpot !== null && (
            <div className="mt-3 rounded-2xl p-4 text-xs sm:hidden" style={{ background: 'var(--v-pill-bg)', color: 'var(--v-muted)' }}>
              <strong className="block text-sm" style={{ color: 'var(--v-ink)' }}>
                {(locale === 'zh' ? SPOTS[idx][openSpot].zh : SPOTS[idx][openSpot].en)[0]}
              </strong>
              {(locale === 'zh' ? SPOTS[idx][openSpot].zh : SPOTS[idx][openSpot].en)[1]}
            </div>
          )}
        </div>

        {/* Scene selector chips */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5" data-testid="v5-scene-controls" data-index={idx}>
          {t.scenes.items.map((item, i) => (
            <button key={item.tag} type="button" className="v5-scene-chip" data-active={idx === i} onClick={() => jumpTo(i)}>
              {item.tag}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
