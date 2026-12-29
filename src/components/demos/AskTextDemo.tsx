import { useState } from 'react'
import { Highlighter, PenLine, Sparkles } from 'lucide-react'
import { useI18n } from '../../i18n'

type ItemId = 'opp' | 'free'

/** 演示 2：选中就问 —— 点击短语浮出「了解 / 注解 / 标记」（对应讲义正文的 1 / 2 / 3 菜单） */
export function AskTextDemo() {
  const { t } = useI18n()
  const d = t.askText
  const [selected, setSelected] = useState<ItemId | null>(null)
  const [explained, setExplained] = useState<string | null>(null)
  const [marked, setMarked] = useState<string[]>([])
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [noteOpen, setNoteOpen] = useState(false)
  const [draft, setDraft] = useState('')

  const pick = (id: ItemId) => {
    setSelected(id)
    setExplained(null)
    setNoteOpen(false)
    setDraft(notes[id] ?? '')
  }

  return (
    <div>
      <p className="text-[15px] text-muted">{d.hint}</p>

      <p className="mt-7 text-[20px] leading-[2.1] text-ink sm:text-[22px]">
        {d.tokens.map((tok, i) => {
          if (!('id' in tok) || !tok.id) return <span key={i}>{tok.text}</span>
          const id = tok.id as ItemId
          const isMarked = marked.includes(id)
          const isSelected = selected === id
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(id)}
              aria-label={d.items[id].label}
              className={`mx-1 cursor-pointer rounded-lg px-2 py-0.5 font-medium transition-colors duration-200 ${
                isSelected
                  ? 'bg-accent text-accent-ink'
                  : isMarked
                    ? 'bg-warn/25 text-ink-strong'
                    : 'bg-bg-deep text-ink-strong hover:bg-accent/15'
              }`}
            >
              {tok.text}
            </button>
          )
        })}
      </p>

      {selected && (
        <div className="mt-7 flex flex-wrap items-center gap-2.5" role="toolbar" aria-label="Text actions">
          <button
            type="button"
            onClick={() => {
              setExplained(d.items[selected].explain)
              setNoteOpen(false)
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-bg-deep px-4 py-2 text-sm font-semibold text-ink-strong transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <Sparkles size={15} />
            {d.menuKnow}
          </button>
          <button
            type="button"
            onClick={() => {
              setNoteOpen((v) => !v)
              setDraft(notes[selected] ?? d.defaultNote)
              setExplained(null)
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-bg-deep px-4 py-2 text-sm font-semibold text-ink-strong transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <PenLine size={15} />
            {d.menuNote}
          </button>
          <button
            type="button"
            aria-pressed={marked.includes(selected)}
            onClick={() =>
              setMarked((prev) => (prev.includes(selected) ? prev.filter((x) => x !== selected) : [...prev, selected]))
            }
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              marked.includes(selected)
                ? 'bg-warn/30 text-ink-strong'
                : 'bg-bg-deep text-ink-strong hover:bg-accent hover:text-accent-ink'
            }`}
          >
            <Highlighter size={15} />
            {d.menuMark}
          </button>
        </div>
      )}

      {explained && selected && (
        <div className="mt-6 rounded-[22px] bg-bg p-6 sm:p-7" data-testid="ask-explain">
          <p className="text-xs font-semibold tracking-wide text-accent">
            {d.knowTag} · {d.items[selected].label}
          </p>
          <p className="mt-2.5 text-[16.5px] leading-[1.85] text-ink-strong">{explained}</p>
        </div>
      )}

      {noteOpen && selected && (
        <div className="mt-6 rounded-[22px] bg-bg p-6">
          <label className="block text-xs font-semibold text-accent">
            {d.items[selected].label} · {d.menuNote}
          </label>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={d.notePlaceholder}
            rows={2}
            className="mt-3 w-full resize-none rounded-xl bg-panel px-4 py-3 text-[15px] leading-relaxed text-ink outline-none"
          />
          <button
            type="button"
            onClick={() => {
              setNotes((prev) => ({ ...prev, [selected]: draft.trim() || d.defaultNote }))
              setNoteOpen(false)
            }}
            className="mt-3 cursor-pointer rounded-full bg-ink-strong px-5 py-2 text-sm font-semibold text-bg"
          >
            {d.noteSave}
          </button>
        </div>
      )}

      {selected && notes[selected] && !noteOpen && !explained && (
        <div className="mt-6 rounded-[22px] bg-bg p-6">
          <p className="text-xs font-semibold text-accent">{d.noteSavedTag}</p>
          <p className="mt-2 text-[15.5px] leading-relaxed text-ink-strong">{notes[selected]}</p>
        </div>
      )}
    </div>
  )
}
