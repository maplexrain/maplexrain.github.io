import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { useI18n } from '@/i18n'
import { SectionHeading } from './ui/SectionHeading'
import { Reveal } from './ui/Reveal'

export function Gallery() {
  const { t, locale } = useI18n()
  const g = t.gallery
  const [openIdx, setOpenIdx] = useState<number | null>(null)

  useEffect(() => {
    if (openIdx === null) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIdx(null)
      if (e.key === 'ArrowRight') setOpenIdx((i) => (i === null ? null : (i + 1) % g.items.length))
      if (e.key === 'ArrowLeft') setOpenIdx((i) => (i === null ? null : (i - 1 + g.items.length) % g.items.length))
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [openIdx, g.items.length])

  const current = openIdx !== null ? g.items[openIdx] : null

  return (
    <section id="gallery" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          index={g.index}
          kicker={g.kicker}
          titleA={g.titleA}
          titleAccent={g.titleAccent}
          breakAfterA
          subtitle={g.subtitle}
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          {g.items.map((item, idx) => {
            const wide = idx % 4 === 0 || idx % 4 === 3
            return (
              <Reveal key={item.src} delay={(idx % 2) * 0.08} className={wide ? 'lg:col-span-7' : 'lg:col-span-5'}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(idx)}
                  className="group block w-full text-left cursor-pointer"
                >
                  <div className="overflow-hidden rounded-[24px] border border-line bg-elevated shadow-[var(--shadow-soft)] transition-all duration-500 group-hover:border-seal/35 group-hover:-translate-y-1">
                    <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                      <span className="flex gap-1.5">
                        <i className="block h-2 w-2 rounded-full bg-line-strong" />
                        <i className="block h-2 w-2 rounded-full bg-line-strong" />
                        <i className="block h-2 w-2 rounded-full bg-line-strong" />
                      </span>
                      <span className="font-mono text-[10px] text-faint">{item.tag}</span>
                    </div>
                    <div className="relative aspect-[16/9.5] overflow-hidden bg-sunken">
                      <img
                        src={item.src}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <span className="absolute bottom-3 right-3 inline-flex translate-y-2 items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1.5 text-xs font-medium text-ink opacity-0 shadow-md backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                        <Expand size={12} className="text-seal" />
                        {locale === 'zh' ? '查看大图' : 'View full size'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 px-1">
                    <h3 className="flex items-center gap-2 text-base font-semibold text-ink group-hover:text-seal transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-[13px]">{item.desc}</p>
                  </div>
                </button>
              </Reveal>
            )
          })}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {current && openIdx !== null ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenIdx(null)}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/88 p-4 backdrop-blur-lg sm:p-8"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(null)}
              className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setOpenIdx((openIdx - 1 + g.items.length) % g.items.length)
              }}
              className="absolute left-3 sm:left-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              aria-label="Previous"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setOpenIdx((openIdx + 1) % g.items.length)
              }}
              className="absolute right-3 sm:right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              aria-label="Next"
            >
              <ChevronRight size={22} />
            </button>

            <motion.div
              key={current.src}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-full max-w-6xl flex-col items-center"
            >
              <img
                src={current.src}
                alt={current.title}
                className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
              <div className="mt-4 text-center">
                <div className="font-mono text-xs text-white/50">
                  {openIdx + 1} / {g.items.length} · {current.tag}
                </div>
                <h4 className="mt-1 text-base font-semibold text-white">{current.title}</h4>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}
