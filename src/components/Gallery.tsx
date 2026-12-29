import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useI18n } from '../i18n'
import { SectionHeader } from './ui/SectionHeader'
import { EASE } from './ui/motion'

const SPANS = [
  'lg:col-span-7',
  'lg:col-span-5',
  'lg:col-span-5',
  'lg:col-span-7',
  'lg:col-span-4',
  'lg:col-span-4',
  'lg:col-span-4',
  'lg:col-span-12',
]

/** 04 · 真实界面：应用实拍画廊 + 全屏检视 */
export function Gallery() {
  const { t } = useI18n()
  const g = t.gallery
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? null : (i + 1) % g.items.length))
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? null : (i - 1 + g.items.length) % g.items.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, g.items.length])

  const active = open === null ? null : g.items[open]

  return (
    <section id="gallery" className="border-b border-line">
      <div className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <SectionHeader
          index={g.index}
          kicker={g.kicker}
          lines={[
            g.titleA,
            <span key="accent" className="text-accent">
              {g.titleAccent}
            </span>,
          ]}
          subtitle={g.subtitle}
        />
      </div>

      <div className="grid grid-cols-1 gap-px border-t border-line bg-line lg:grid-cols-12">
        {g.items.map((item, i) => (
          <motion.button
            key={item.src}
            type="button"
            onClick={() => setOpen(i)}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-6% 0px' }}
            transition={{ duration: 0.7, delay: (i % 2) * 0.08, ease: EASE }}
            className={`group bg-bg p-4 text-left sm:p-6 ${SPANS[i % SPANS.length]}`}
          >
            <div className="flex items-center justify-between">
              <span className="mono-label transition-colors group-hover:text-accent">
                FIG.{String(i + 1).padStart(2, '0')}
              </span>
              <span className="mono-label">{item.tag}</span>
            </div>
            <div className="mt-3 overflow-hidden border border-line">
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                className={`w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015] ${
                  i === g.items.length - 1 ? 'max-h-[420px] object-cover object-top' : ''
                }`}
              />
            </div>
            <p className="mt-3 text-[13px] font-medium text-ink">{item.title}</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{item.desc}</p>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {active && open !== null && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setOpen(null)
            }}
          >
            <div className="absolute inset-0 bg-bg/90 backdrop-blur-[2px]" />
            <motion.figure
              key={active.src}
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="relative z-10 w-full max-w-5xl border border-line-strong bg-bg"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <span className="mono-label text-accent">
                  FIG.{String(open + 1).padStart(2, '0')} / {String(g.items.length).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-3">
                  <span className="mono-label hidden sm:inline">← → · ESC</span>
                  <button
                    type="button"
                    onClick={() => setOpen(null)}
                    aria-label={t.nav.close}
                    className="text-faint transition-colors hover:text-ink"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
              <img src={active.src} alt={active.title} className="max-h-[70vh] w-full object-contain bg-bg" />
              <figcaption className="border-t border-line px-4 py-3">
                <p className="text-[13px] font-medium text-ink">{active.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted">{active.desc}</p>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
