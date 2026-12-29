import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export type ThemeMode = 'light' | 'dark'

interface ThemeContextValue {
  theme: ThemeMode
  setTheme: (next: ThemeMode, origin?: { x: number; y: number }) => void
  toggleTheme: (origin?: { x: number; y: number }) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
const STORAGE_KEY = 'unyra-site-theme'

function readInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme
    if (attr === 'light' || attr === 'dark') return attr
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore
  }
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

interface ViewTransition {
  ready: Promise<void>
  finished: Promise<void>
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme)
  const manualRef = useRef<boolean>(false)

  const applyDom = useCallback((next: ThemeMode) => {
    document.documentElement.dataset.theme = next
    document.documentElement.style.colorScheme = next
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', next === 'dark' ? '#141310' : '#f5f1e8')
  }, [])

  useEffect(() => {
    applyDom(theme)
  }, [theme, applyDom])

  // Follow OS theme only until the user explicitly chooses one
  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY)) manualRef.current = true
    } catch {
      // ignore
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => {
      if (!manualRef.current) setThemeState(e.matches ? 'dark' : 'light')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const setTheme = useCallback(
    (next: ThemeMode, origin?: { x: number; y: number }) => {
      manualRef.current = true
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // ignore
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
          const y = origin?.y ?? 48
          const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
          document.documentElement.animate(
            {
              clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
            },
            {
              duration: 620,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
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
