import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../i18n'
import { SectionHeader } from './ui/SectionHeader'
import { EASE } from './ui/motion'
import { LearnDemo } from './demos/LearnDemo'
import { TeamDemo } from './demos/TeamDemo'
import { DocDemo } from './demos/DocDemo'
import { ExamDemo } from './demos/ExamDemo'
import { MessageDemo } from './demos/MessageDemo'

/** 02 · 核心能力：五个可交互演示，章节刻度切换 + 键盘左右键 */
export function Showcase() {
  const { t } = useI18n()
  const tabs = t.showcase.tabs
  const [tab, setTab] = useState(0)
  const current = tabs[tab]

  const render = () => {
    switch (current.id) {
      case 'learn':
        return <LearnDemo />
      case 'team':
        return <TeamDemo />
      case 'doc':
        return <DocDemo />
      case 'exam':
        return <ExamDemo />
      default:
        return <MessageDemo />
    }
  }

  return (
    <section id="showcase" className="border-b border-line">
      <div className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <SectionHeader
          index={t.showcase.index}
          kicker={t.showcase.kicker}
          lines={[
            t.showcase.titleA,
            <span key="accent" className="text-accent">
              {t.showcase.titleAccent}
            </span>,
          ]}
          subtitle={t.showcase.subtitle}
        />
      </div>

      <div className="border-t border-line">
        <div
          role="tablist"
          aria-label={t.showcase.kicker}
          className="grid grid-cols-2 gap-px bg-line sm:grid-cols-5"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault()
              setTab((i) => (i + 1) % tabs.length)
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault()
              setTab((i) => (i - 1 + tabs.length) % tabs.length)
            }
          }}
        >
          {tabs.map((item, i) => {
            const on = tab === i
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls={`panel-${item.id}`}
                id={`tab-${item.id}`}
                onClick={() => setTab(i)}
                className={`relative bg-bg px-4 py-4 text-left transition-colors duration-200 ${
                  on ? 'bg-panel' : 'hover:bg-panel/60'
                }`}
              >
                <span className={`mono-label block ${on ? 'text-accent' : ''}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="mt-2.5 block text-sm font-medium text-ink">{item.label}</span>
                <span className="mt-1 block text-[12px] text-faint">{item.sub}</span>
                {on && (
                  <motion.span
                    layoutId="chapter-underline"
                    className="absolute inset-x-0 bottom-0 h-px bg-accent"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div className="flex items-center justify-between border-y border-line px-4 py-2.5">
          <span className="mono-label">
            {t.ui.specimen} {String(tab + 1).padStart(2, '0')} / {String(tabs.length).padStart(2, '0')} · {current.id}
          </span>
          <span className="mono-label hidden sm:inline">{current.label}</span>
        </div>

        <div role="tabpanel" id={`panel-${current.id}`} aria-labelledby={`tab-${current.id}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              {render()}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="border-t border-line px-4 py-3 text-[12px] leading-relaxed text-faint">
          {t.showcase.honestNote}
        </p>
      </div>
    </section>
  )
}
