import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Info } from 'lucide-react'
import { useI18n } from '@/i18n'
import { SectionHeading } from './ui/SectionHeading'
import { Reveal } from './ui/Reveal'
import { LearnGraphDemo } from './demos/LearnGraphDemo'
import { AgentTeamDemo } from './demos/AgentTeamDemo'
import { DocLabDemo } from './demos/DocLabDemo'
import { OpenBookDemo } from './demos/OpenBookDemo'
import { MessageAnthology } from './demos/MessageAnthology'

type TabId = 'learn' | 'team' | 'doc' | 'exam' | 'message'

export function Showcase() {
  const { t } = useI18n()
  const [active, setActive] = useState<TabId>('learn')

  return (
    <section id="showcase" className="relative py-24 sm:py-28">
      {/* Subtle band tint */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line-strong to-transparent" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            index={t.showcase.index}
            kicker={t.showcase.kicker}
            titleA={t.showcase.titleA}
            titleAccent={t.showcase.titleAccent}
            subtitle={t.showcase.subtitle}
          />
          <Reveal delay={0.15}>
            <div className="flex max-w-sm items-start gap-2.5 rounded-2xl border border-line bg-elevated/70 p-3.5 text-xs leading-relaxed text-muted">
              <Info size={15} className="mt-0.5 shrink-0 text-seal" />
              <span>{t.showcase.honestNote}</span>
            </div>
          </Reveal>
        </div>

        {/* Tab selector */}
        <Reveal delay={0.1}>
          <div
            role="tablist"
            aria-label={t.showcase.kicker}
            className="mt-12 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
          >
            {t.showcase.tabs.map((tab) => {
              const isActive = active === tab.id
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActive(tab.id as TabId)}
                  className={`relative rounded-2xl px-4 py-3.5 text-left transition-colors cursor-pointer ${
                    isActive ? 'text-seal-on' : 'border border-line bg-elevated/70 text-ink hover:border-line-strong'
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="showcase-active-tab"
                      className="absolute inset-0 rounded-2xl bg-seal shadow-[0_14px_28px_-14px_var(--glow)]"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  ) : null}
                  <span className="relative z-10 block">
                    <span className="block text-sm font-semibold">{tab.label}</span>
                    <span className={`mt-0.5 block text-[11px] ${isActive ? 'text-seal-on/80' : 'text-faint'}`}>
                      {tab.sub}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </Reveal>

        {/* Active demo stage */}
        <div className="mt-6 rounded-[32px] border border-line bg-elevated/50 p-3 backdrop-blur-sm sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              {active === 'learn' ? <LearnGraphDemo /> : null}
              {active === 'team' ? <AgentTeamDemo /> : null}
              {active === 'doc' ? <DocLabDemo /> : null}
              {active === 'exam' ? <OpenBookDemo /> : null}
              {active === 'message' ? <MessageAnthology /> : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
