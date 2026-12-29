import { useEffect } from 'react'

/**
 * 全局背景层：静态发丝网格 + 光标处点亮的网格线 + 光标光晕。
 * 把指针坐标写进 documentElement 的 --mx / --my，供全站 CSS 读取。
 */
export function GridBackdrop() {
  useEffect(() => {
    const root = document.documentElement
    let raf = 0
    let x = window.innerWidth / 2
    let y = window.innerHeight * 0.28

    const apply = () => {
      root.style.setProperty('--mx', `${x}px`)
      root.style.setProperty('--my', `${y}px`)
    }
    apply()

    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(apply)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
      root.style.removeProperty('--mx')
      root.style.removeProperty('--my')
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="grid-lines absolute inset-0" />
      <div className="grid-lines-bright absolute inset-0" />
      <div className="pointer-glow absolute inset-0" />
      <div className="top-beam absolute inset-x-0 top-0 h-[420px]" />
    </div>
  )
}
