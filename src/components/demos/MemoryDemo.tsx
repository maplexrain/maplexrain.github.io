import { useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useI18n } from '../../i18n'

function score(i: number, seed: number) {
  let h = Math.imul(i + 17, 2654435761) ^ Math.imul(seed + 31, 40503)
  h ^= h >>> 13
  return h >>> 0
}

/** 演示 3：遮词自测（记忆模式）—— 按比例均匀遮住重点词组，文字位置不动，悬停或点按偷看 */
export function MemoryDemo() {
  const { t } = useI18n()
  const d = t.memory
  const [coverage, setCoverage] = useState(42)
  const [seed, setSeed] = useState(1)
  const [pinned, setPinned] = useState<number[]>([])

  const keyIndices = useMemo(
    () => d.tokens.map((tok, i) => ('key' in tok && tok.key ? i : -1)).filter((i) => i >= 0),
    [d.tokens],
  )

  const hiddenSet = useMemo(() => {
    const count = Math.max(1, Math.min(keyIndices.length, Math.round((keyIndices.length * coverage) / 100)))
    const ranked = [...keyIndices].sort((a, b) => score(a, seed) - score(b, seed))
    return new Set(ranked.slice(0, count))
  }, [keyIndices, coverage, seed])

  return (
    <div>
      <p className="text-[15px] text-muted">{d.hint}</p>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-6">
        <label className="w-full max-w-xs">
          <span className="flex items-center justify-between text-sm font-medium text-ink">
            <span>{d.coverageLabel}</span>
            <span className="font-semibold text-accent">{coverage}%</span>
          </span>
          <input
            type="range"
            min={15}
            max={85}
            value={coverage}
            aria-label={d.coverageLabel}
            onChange={(e) => setCoverage(Number(e.target.value))}
            className="warm-range mt-3"
          />
        </label>

        <button
          type="button"
          onClick={() => {
            setSeed((s) => s + 1)
            setPinned([])
          }}
          className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-bg-deep px-4 py-2 text-sm font-semibold text-ink-strong transition-colors hover:text-accent"
        >
          <RefreshCw size={14} className="transition-transform duration-500 group-hover:rotate-180" />
          {d.reshuffle}
        </button>
      </div>

      <p className="mt-8 text-[20px] leading-[2.25] text-ink sm:text-[22px]" data-testid="memory-passage">
        {d.tokens.map((tok, i) =>
          hiddenSet.has(i) ? (
            <button
              key={i}
              type="button"
              className="mask-token"
              data-peek={pinned.includes(i) ? 'true' : 'false'}
              aria-label={tok.text}
              onClick={() => setPinned((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))}
            >
              {tok.text}
            </button>
          ) : (
            <span key={i}>{tok.text}</span>
          ),
        )}
      </p>

      <p className="mt-5 text-xs text-faint">{d.peekHint}</p>
    </div>
  )
}
