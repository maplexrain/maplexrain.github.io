import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useI18n } from '../i18n'
import { SectionHeader } from './ui/SectionHeader'
import { EASE, Rise } from './ui/motion'
import { PalettePlayground } from './PalettePlayground'

export function Gallery() {
  const { t } = useI18n()
  const d = t.gallery
  const [index, setIndex] = useState<number | null>(null)

  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIndex(null)
      if (e.key === 'ArrowRight') setIndex((i) => (i === null ? null : (i + 1) % d.items.length))
      if (e.key === 'ArrowLeft') setIndex((i) => (i === null ? null : (i - 1 + d.items.length) % d.items.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, d.items.length])

  const current = index !== null ? d.items[index] : null

  return (
    <section id="gallery" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1120px] px-6">
        <SectionHeader title={d.title} subtitle={d.subtitle} />

        <div className="mt-14 grid gap-10 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-14">
          {d.items.map((item, i) => (
            <Rise key={item.src} delay={(i % 2) * 0.08}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                className="group block w-full cursor-pointer text-left"
              >
                <div className="overflow-hidden rounded-[26px] bg-panel shadow-[0_28px_56px_-36px_rgba(46,42,37,0.38)]">
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-5 text-[19px] font-semibold text-ink-strong transition-colors group-hover:text-accent">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[14.5px] text-muted">{item.desc}</p>
              </button>
            </Rise>
          ))}
        </div>

        <PalettePlayground />
      </div>

      <AnimatePresence>
        {current && index !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-12"
            onClick={() => setIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
          >
            <button
              type="button"
              onClick={() => setIndex(null)}
              aria-label={d.close}
              className="absolute top-5 right-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25"
            >
              <X size={20} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setIndex((index - 1 + d.items.length) % d.items.length)
              }}
              aria-label={d.prev}
              className="absolute left-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25 sm:left-6"
            >
              <ChevronLeft size={22} />
            </button>

            <motion.div
              key={current.src}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="max-h-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={current.src}
                alt={current.title}
                className="max-h-[80vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
              />
              <p className="mt-4 text-center text-sm text-white/85">{current.title}</p>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setIndex((index + 1) % d.items.length)
              }}
              aria-label={d.next}
              className="absolute right-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25 sm:right-6"
            >
              <ChevronRight size={22} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
