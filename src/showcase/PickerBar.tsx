import { useLocation, useNavigate } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../theme/ThemeProvider'
import { useI18n } from '../i18n'

const CONCEPTS = [
  { n: 1, to: '/', zh: '经纬', en: 'Editorial' },
  { n: 2, to: '/v2', zh: '极光', en: 'Aurora' },
  { n: 3, to: '/v3', zh: '几何', en: 'Playful' },
  { n: 4, to: '/v4', zh: '墨朱', en: 'Ink & Seal' },
  { n: 5, to: '/v5', zh: '剧场', en: 'Cinema' },
] as const

/** Floating concept switcher for comparing the 5 homepage directions (tool chrome, not part of a variant's brand UI). */
export function PickerBar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const { locale, toggleLocale } = useI18n()

  const activeNum = (() => {
    if (location.pathname === '/v2') return 2
    if (location.pathname === '/v3') return 3
    if (location.pathname === '/v4') return 4
    if (location.pathname === '/v5') return 5
    return 1
  })()

  return (
    <nav
      data-testid="picker-bar"
      aria-label="Concept switcher"
      className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 rounded-full p-1.5 text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] backdrop-blur-xl"
      style={{ backgroundColor: 'rgba(20, 20, 24, 0.88)', border: '1px solid rgba(255,255,255,0.12)' }}
    >
      <div className="flex items-center gap-1">
        {CONCEPTS.map((c) => {
          const on = activeNum === c.n
          return (
            <button
              key={c.n}
              type="button"
              data-testid={`pick-v${c.n}`}
              aria-current={on ? 'page' : undefined}
              title={`${c.n}. ${c.zh} / ${c.en}`}
              onClick={() => {
                if (!on) navigate(c.to)
              }}
              className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-all duration-200 sm:px-3 ${
                on ? 'bg-[#e8442e] text-white' : 'text-white/75 hover:bg-white/12 hover:text-white'
              }`}
            >
              <span className={on ? 'font-bold' : 'font-mono opacity-80'}>{c.n}</span>
              <span className="hidden sm:inline">{locale === 'zh' ? c.zh : c.en}</span>
            </button>
          )
        })}

        <span className="mx-1 h-4 w-px bg-white/15" />

        <button
          type="button"
          onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
          aria-label={theme === 'dark' ? 'Switch to light theme / 切换到亮色' : 'Switch to dark theme / 切换到暗色'}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/12 hover:text-white"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button
          type="button"
          onClick={toggleLocale}
          aria-label="Switch language / 切换语言"
          className="flex h-9 cursor-pointer items-center justify-center rounded-full px-2.5 text-xs font-bold text-white/85 transition-colors hover:bg-white/12 hover:text-white"
        >
          {locale === 'zh' ? 'EN' : '中'}
        </button>
      </div>
    </nav>
  )
}
