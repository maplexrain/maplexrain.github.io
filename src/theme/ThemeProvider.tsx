import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type ThemeMode = 'light' | 'dark'

interface ThemeContextValue {
  theme: ThemeMode
  setTheme: (next: ThemeMode, origin?: { x: number; y: number }) => void
  toggleTheme: (origin?: { x: number; y: number }) => void
  /** Switch a variant's preferred mood without persisting (skipped if user manually chose a theme). */
  setAmbientTheme: (next: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
const STORAGE_KEY = 'unyra-site-theme'
const PINNED_KEY = 'unyra-theme-pinned'

function readInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
    const pinned = sessionStorage.getItem(PINNED_KEY) === '1'
    if (!pinned && (window.location.pathname === '/v2' || window.location.pathname === '/v5')) return 'dark'
  } catch {
    // ignore storage errors
  }
  return 'light'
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
    root.classList.toggle('dark', next === 'dark')
    root.style.colorScheme = next
  }, [])

  useEffect(() => {
    applyDom(theme)
  }, [theme, applyDom])

  const runTransition = useCallback(
    (next: ThemeMode, origin?: { x: number; y: number }) => {
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => ViewTransition
      }
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (!doc.startViewTransition || reduced || next === document.documentElement.dataset.theme) {
        setThemeState(next)
        applyDom(next)
        return
      }

      const vt = doc.startViewTransition(() => {
        setThemeState(next)
        applyDom(next)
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
              duration: 560,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          )
        })
        .catch(() => undefined)
    },
    [applyDom],
  )

  const setTheme = useCallback(
    (next: ThemeMode, origin?: { x: number; y: number }) => {
      try {
        localStorage.setItem(STORAGE_KEY, next)
        sessionStorage.setItem(PINNED_KEY, '1')
      } catch {
        // ignore storage errors
      }
      runTransition(next, origin)
    },
    [runTransition],
  )

  const setAmbientTheme = useCallback(
    (next: ThemeMode) => {
      try {
        if (sessionStorage.getItem(PINNED_KEY) === '1') return
      } catch {
        // ignore
      }
      setThemeState(next)
      applyDom(next)
    },
    [applyDom],
  )

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      setTheme(theme === 'light' ? 'dark' : 'light', origin)
    },
    [theme, setTheme],
  )

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, setAmbientTheme }),
    [theme, setTheme, toggleTheme, setAmbientTheme],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
