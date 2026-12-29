import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../i18n'
import { SectionHeader } from './ui/SectionHeader'
import { EASE } from './ui/motion'
import { ClickLearnDemo } from './demos/ClickLearnDemo'
import { AskTextDemo } from './demos/AskTextDemo'
import { MemoryDemo } from './demos/MemoryDemo'
import { OpenBookPlay } from './demos/OpenBookPlay'

export function TrySection() {
  const { t } = useI18n()
  const [active, setActive] = useState('learn')

  return (
    <section id="try" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1040px] px-6">
        <SectionHeader title={t.tryIt.title} subtitle={t.tryIt.subtitle} />

        <div className="mt-10 flex justify-center">
          <div className="seg-track" role="tablist" aria-label={t.tryIt.title}>
            {t.tryIt.tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active === tab.id}
                data-active={active === tab.id}
                onClick={() => setActive(tab.id)}
                className="seg-btn"
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="paper-surface mt-8 min-h-[420px] px-6 py-10 sm:px-12 sm:py-12" role="tabpanel">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EASE }}
            >
              {active === 'learn' && <ClickLearnDemo />}
              {active === 'ask' && <AskTextDemo />}
              {active === 'memory' && <MemoryDemo />}
              {active === 'exam' && <OpenBookPlay />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
