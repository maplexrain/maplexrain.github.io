import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Check, Download, Languages, Moon, Search, Sun } from 'lucide-react'
import { useI18n } from '../i18n'
import { useTheme } from '../theme/ThemeProvider'
import { useGitHubRepo } from '../hooks/useGitHubRepo'
import { EASE } from './ui/motion'

interface Item {
  id: string
  group: 'sections' | 'actions'
  label: string
  hint?: string
  run: () => void
}

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

/** ⌘K / Ctrl+K 命令面板：跳转章节与执行操作，键盘优先 */
export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { t, toggleLocale } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const repo = useGitHubRepo()
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const items = useMemo<Item[]>(() => {
    const sections: Item[] = [
      { id: 'why', group: 'sections', label: t.nav.why, hint: '01', run: () => location.assign('#why') },
      { id: 'showcase', group: 'sections', label: t.nav.showcase, hint: '02', run: () => location.assign('#showcase') },
      { id: 'local', group: 'sections', label: t.nav.local, hint: '03', run: () => location.assign('#local') },
      { id: 'gallery', group: 'sections', label: t.nav.gallery, hint: '04', run: () => location.assign('#gallery') },
      { id: 'download', group: 'sections', label: t.nav.download, hint: '↓', run: () => location.assign('#download') },
    ]
    const actions: Item[] = [
      {
        id: 'theme',
        group: 'actions',
        label: t.ui.cmd.toggleTheme,
        hint: theme === 'dark' ? 'LIGHT' : 'DARK',
        run: () => toggleTheme(),
      },
      { id: 'lang', group: 'actions', label: t.ui.cmd.toggleLang, hint: 'ZH / EN', run: () => toggleLocale() },
      {
        id: 'download',
        group: 'actions',
        label: t.ui.cmd.download,
        hint: repo.tag,
        run: () => window.open(repo.downloadUrl, '_blank', 'noopener'),
      },
      {
        id: 'github',
        group: 'actions',
        label: t.ui.cmd.github,
        hint: 'github.com',
        run: () => window.open('https://github.com/maplexrain/unyra', '_blank', 'noopener'),
      },
      {
        id: 'releases',
        group: 'actions',
        label: t.ui.cmd.releases,
        hint: 'releases',
        run: () => window.open('https://github.com/maplexrain/unyra/releases', '_blank', 'noopener'),
      },
      {
        id: 'qq',
        group: 'actions',
        label: copied ? t.ui.copied : t.ui.cmd.copyQQ,
        hint: '851412626',
        run: () => {
          navigator.clipboard?.writeText('851412626').catch(() => undefined)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1600)
        },
      },
    ]
    return [...sections, ...actions]
  }, [t, theme, repo, copied, toggleTheme, toggleLocale])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) => item.label.toLowerCase().includes(q) || (item.hint ?? '').toLowerCase().includes(q),
    )
  }, [items, query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setIndex(0)
    const id = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(id)
  }, [open])

  useEffect(() => {
    setIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const run = (item: Item) => {
    onClose()
    item.run()
  }

  const icon = (id: string) => {
    if (id === 'theme') return theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />
    if (id === 'lang') return <Languages size={14} />
    if (id === 'download') return <Download size={14} />
    if (id === 'qq') return copied ? <Check size={14} /> : <ArrowUpRight size={14} />
    if (id === 'github' || id === 'releases') return <ArrowUpRight size={14} />
    return <span className="mono-label w-3.5 text-center">{id === 'download' ? '↓' : '·'}</span>
  }

  const groups: Array<{ key: Item['group']; title: string; list: Item[] }> = [
    { key: 'sections', title: t.ui.cmd.sections, list: filtered.filter((i) => i.group === 'sections') },
    { key: 'actions', title: t.ui.cmd.actions, list: filtered.filter((i) => i.group === 'actions') },
  ]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <div className="absolute inset-0 bg-bg/75 backdrop-blur-[2px]" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t.ui.cmd.title}
            className="relative z-10 w-full max-w-[560px] border border-line-strong bg-bg"
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.24, ease: EASE }}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search size={15} className="text-faint" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    setIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
                  } else if (e.key === 'Enter') {
                    e.preventDefault()
                    const item = filtered[index]
                    if (item) run(item)
                  }
                }}
                placeholder={t.ui.cmd.placeholder}
                className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-faint"
              />
              <button
                type="button"
                onClick={onClose}
                className="mono-label shrink-0 border border-line px-1.5 py-0.5 transition-colors hover:border-line-strong hover:text-ink"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[52vh] overflow-y-auto py-2">
              {filtered.length === 0 && <p className="px-4 py-6 text-sm text-faint">{t.ui.cmd.empty}</p>}
              {groups.map((group) =>
                group.list.length ? (
                  <div key={group.key} className="pb-1">
                    <p className="mono-label px-4 py-2">{group.title}</p>
                    {group.list.map((item) => {
                      const flatIndex = filtered.indexOf(item)
                      const active = flatIndex === index
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setIndex(flatIndex)}
                          onClick={() => run(item)}
                          className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                            active ? 'bg-panel text-ink' : 'text-muted'
                          }`}
                        >
                          <span className={active ? 'text-accent' : 'text-faint'}>{icon(item.id)}</span>
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.hint && <span className="mono-label">{item.hint}</span>}
                        </button>
                      )
                    })}
                  </div>
                ) : null,
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line px-4 py-2">
              <span className="mono-label">↑ ↓ · ENTER</span>
              <span className="mono-label">{t.ui.cmd.title}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
