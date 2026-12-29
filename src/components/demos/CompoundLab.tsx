import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'

const MONTHLY_RATE = 0.06 / 12

function futureValue(monthly: number, months: number) {
  if (months <= 0) return 0
  return (monthly * (Math.pow(1 + MONTHLY_RATE, months) - 1)) / MONTHLY_RATE
}

/** 设计龟「互动小实验」示意：拖动每月投入与年数，实时看本金与复利曲线的差距 */
export function CompoundLab() {
  const { t, locale } = useI18n()
  const d = t.lab
  const [monthly, setMonthly] = useState(1000)
  const [years, setYears] = useState(20)

  const months = years * 12
  const principal = monthly * months
  const total = futureValue(monthly, months)
  const sym = locale === 'zh' ? '¥' : '$'
  const fmt = (n: number) => sym + Math.round(n).toLocaleString('en-US')

  // 采样 40 个点绘制平滑增长曲线
  const { areaPath, totalLine, principalLine } = useMemo(() => {
    const W = 560
    const H = 220
    const maxY = Math.max(1, futureValue(monthly, 360)) // 以 30 年最大值为纵轴基准，曲线随年数增长不会顶穿
    const x = (m: number) => (m / 360) * (W - 24) + 12
    const y = (v: number) => H - 22 - (v / maxY) * (H - 40)

    const pts: Array<[number, number]> = []
    const ppts: Array<[number, number]> = []
    const steps = 60
    for (let s = 0; s <= steps; s++) {
      const m = (s / steps) * months
      pts.push([x(m), y(futureValue(monthly, m))])
      ppts.push([x(m), y(monthly * m)])
    }
    const lineStr = (arr: Array<[number, number]>) =>
      arr.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')
    const end = pts[pts.length - 1]
    const start = pts[0]
    return {
      areaPath: `${lineStr(pts)} L ${end[0].toFixed(1)} ${H - 22} L ${start[0].toFixed(1)} ${H - 22} Z`,
      totalLine: lineStr(pts),
      principalLine: lineStr(ppts),
    }
  }, [monthly, months])

  return (
    <div>
      <h3 className="text-xl font-semibold text-ink-strong sm:text-[22px]">{d.title}</h3>
      <p className="mt-2 text-[15px] text-muted">{d.desc}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[280px_1fr] lg:items-center lg:gap-12">
        <div className="space-y-7">
          <label className="block">
            <span className="flex items-baseline justify-between text-sm text-muted">
              <span>{d.monthly}</span>
              <span className="text-lg font-semibold text-ink-strong">{fmt(monthly)}</span>
            </span>
            <input
              type="range"
              min={100}
              max={5000}
              step={100}
              value={monthly}
              aria-label={d.monthly}
              onChange={(e) => setMonthly(Number(e.target.value))}
              className="warm-range mt-3"
            />
          </label>

          <label className="block">
            <span className="flex items-baseline justify-between text-sm text-muted">
              <span>{d.years}</span>
              <span className="text-lg font-semibold text-ink-strong">
                {years} {d.yearUnit}
              </span>
            </span>
            <input
              type="range"
              min={1}
              max={30}
              value={years}
              aria-label={d.years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="warm-range mt-3"
            />
          </label>

          <div className="rounded-[20px] bg-bg p-5">
            <p className="text-xs font-medium text-muted">{d.totalLabel}</p>
            <p className="mt-1.5 text-[32px] leading-tight font-bold tracking-tight text-accent-deep" data-testid="lab-total">
              {fmt(total)}
            </p>
            <p className="mt-2 text-xs text-muted">
              {d.principalLabel} {fmt(principal)}
            </p>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-5 text-xs text-muted">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" />
              {d.curveTotal}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-faint" />
              {d.curvePrincipal}
            </span>
          </div>
          <svg viewBox="0 0 560 220" className="h-auto w-full overflow-visible" aria-label={d.title}>
            <defs>
              <linearGradient id="lab-area-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.26} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#lab-area-grad)" />
            <path d={principalLine} fill="none" stroke="var(--faint)" strokeWidth={2} strokeDasharray="5 5" />
            <path d={totalLine} fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" />
          </svg>
          <p className="mt-4 text-xs leading-relaxed text-faint">{d.footnote}</p>
        </div>
      </div>
    </div>
  )
}
