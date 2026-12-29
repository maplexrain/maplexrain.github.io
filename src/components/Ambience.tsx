import { useEffect } from 'react'

/** 全站统一的「启明」氛围：柔光斑 + 圆点纸纹 + 纸张颗粒，随指针轻柔视差（无线条框格） */
export function Ambience() {
  useEffect(() => {
    const root = document.documentElement
    const onMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1
      const h = window.innerHeight || 1
      root.style.setProperty('--px', ((e.clientX / w - 0.5) * 2).toFixed(3))
      root.style.setProperty('--py', ((e.clientY / h - 0.5) * 2).toFixed(3))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className="ambience" aria-hidden="true">
      <div className="amb-blob amb-blob--a" />
      <div className="amb-blob amb-blob--b" />
      <div className="dot-paper" />
      <div className="paper-grain" />
    </div>
  )
}
