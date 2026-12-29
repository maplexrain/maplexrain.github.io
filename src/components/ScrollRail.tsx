import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'

const IDS = ['why', 'showcase', 'local', 'gallery'] as const

/** 右侧章节刻度：当前章节的刻度加长并点亮 */
export function ScrollRail() {
  const { t } = useI18n()
  const [active, setActive] = useState<string>('')

  useEffect(() => {
    const nodes = IDS.map((id) => document.getElementById(id)).filter((n): n is HTMLElement => !!n)
    if (!nodes.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) setActive(visible[0].target.id)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    )
    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  const labels = [t.nav.why, t.nav.showcase, t.nav.local, t.nav.gallery]

  return (
    <nav
      aria-label={t.ui.rail}
      className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 2xl:flex"
    >
      {IDS.map((id, i) => {
        const on = active === id
        return (
          <a key={id} href={`#${id}`} className="group flex items-center gap-2.5">
            <span
              className={`mono-label transition-opacity duration-200 ${
                on ? 'text-accent opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
            >
              {labels[i]}
            </span>
            <span
              className={`h-px transition-all duration-300 ${
                on ? 'w-9 bg-accent' : 'w-4 bg-line-strong group-hover:w-6 group-hover:bg-ink'
              }`}
            />
          </a>
        )
      })}
    </nav>
  )
}
