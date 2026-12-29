import { useEffect, type RefObject } from 'react'
import { useTheme, type ThemeMode } from '../theme/ThemeProvider'

/** Apply a variant's signature light/dark mood on mount (unless user pinned a theme) and sync body bg. */
export function useVariantTheme(
  defaultTheme: ThemeMode,
  scopeRef: RefObject<HTMLDivElement | null>,
  pageTitle?: string,
) {
  const { theme, setAmbientTheme } = useTheme()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setAmbientTheme(defaultTheme)
  }, [defaultTheme, setAmbientTheme])

  useEffect(() => {
    if (pageTitle) document.title = pageTitle
  }, [pageTitle])

  useEffect(() => {
    const el = scopeRef.current
    if (!el) return
    const syncBg = () => {
      const bg = getComputedStyle(el).getPropertyValue('--v-bg').trim()
      if (bg) {
        document.body.style.backgroundColor = bg
        const meta = document.querySelector('meta[name="theme-color"]')
        if (meta) meta.setAttribute('content', bg)
      }
    }
    syncBg()
    const raf = requestAnimationFrame(syncBg)
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.backgroundColor = ''
    }
  }, [theme, scopeRef])
}
