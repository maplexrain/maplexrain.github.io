import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type ThemeMode = 'light' | 'dark'

interface ThemeContextValue {
  theme: ThemeMode
  setTheme: (next: ThemeMode, origin?: { x: number; y: number }) => void
  toggleTheme: (origin?: { x: number; y: number }) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
const STORAGE_KEY = 'unyra-site-theme'

/** 默认夜航（暗色精密）；用户显式选择后以 localStorage 为准。 */
function readInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore storage errors
  }
  const attr = typeof document !== 'undefined' ? document.documentElement.dataset.theme : undefined
  return attr === 'light' ? 'light' : 'dark'
}

interface ViewTransition {
  ready: Promise<void>
  finished: Promise<void>
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme)

  const applyDom = useCallback((next: ThemeMode) => {
    const root = document.documentElement
    root.dataset.theme = next
    root.style.colorScheme = next
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', next === 'dark' ? '#08090b' : '#ffffff')
  }, [])

  useEffect(() => {
    applyDom(theme)
  }, [theme, applyDom])

  const setTheme = useCallback(
    (next: ThemeMode, origin?: { x: number; y: number }) => {
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // ignore storage errors
      }

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => ViewTransition
      }
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (!doc.startViewTransition || reduced || next === document.documentElement.dataset.theme) {
        setThemeState(next)
        applyDom(next)
        return
      }

      document.body.classList.add('vt-active')
      const vt = doc.startViewTransition(() => {
        setThemeState(next)
        applyDom(next)
      })
      vt.finished
        .catch(() => undefined)
        .finally(() => {
          document.body.classList.remove('vt-active')
        })
      vt.ready
        .then(() => {
          const x = origin?.x ?? window.innerWidth / 2
          const y = origin?.y ?? 28
          const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
          document.documentElement.animate(
            {
              clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
            },
            {
              duration: 640,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          )
        })
        .catch(() => undefined)
    },
    [applyDom],
  )

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      setTheme(theme === 'light' ? 'dark' : 'light', origin)
    },
    [theme, setTheme],
  )

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
