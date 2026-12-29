import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Blocks,
  CheckCircle2,
  Cpu,
  FileJson,
  Folder,
  Layers,
  Lock,
  PackageOpen,
  Puzzle,
  ShieldCheck,
  XCircle,
  Zap,
} from 'lucide-react'
import { useI18n } from '@/i18n'
import { PALETTES } from '@/data/palettes'
import { SectionHeading } from './ui/SectionHeading'
import { Reveal } from './ui/Reveal'
import { SpotlightCard } from './ui/SpotlightCard'

export function LocalFirst() {
  const { t, locale } = useI18n()
  const l = t.local

  // Disk explorer
  const [fileIdx, setFileIdx] = useState(1)

  // Network allowlist tester
  const [netResults, setNetResults] = useState<Record<number, boolean>>({})
  const timersRef = useRef<number[]>([])
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const runAllTests = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
    setNetResults({})
    l.netTargets.forEach((t, i) => {
      const id = window.setTimeout(() => {
        setNetResults((prev) => ({ ...prev, [i]: t.allow }))
      }, 140 * i)
      timersRef.current.push(id)
    })
  }

  // Providers
  const [presetIdx, setPresetIdx] = useState(0)
  const currentPreset = l.presets[presetIdx] || l.presets[0]

  // Palettes
  const [paletteId, setPaletteId] = useState('light')
  const palette = PALETTES.find((p) => p.id === paletteId) || PALETTES[0]

  return (
    <section id="local" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          index={l.index}
          kicker={l.kicker}
          titleA={l.titleA}
          titleAccent={l.titleAccent}
          breakAfterA
          subtitle={l.subtitle}
        />

        {/* Row 1: Disk tree + Egress firewall */}
        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <SpotlightCard className="flex h-full flex-col rounded-[28px] border border-line bg-elevated p-6 sm:p-7">
              <div className="flex items-center gap-2.5">
                <Folder size={18} className="text-seal" />
                <h3 className="text-lg font-semibold text-ink">{l.diskTitle}</h3>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-muted">{l.diskSub}</p>

              <div className="mt-5 rounded-2xl border border-line bg-paper p-3.5 font-mono text-xs">
                <div className="flex items-center gap-2 rounded-lg bg-sunken/60 px-2.5 py-2 text-[11px] text-muted">
                  <Folder size={13} className="text-ochre shrink-0" />
                  <span className="truncate">{l.treeRoot}</span>
                </div>
                <div className="mt-2 space-y-1">
                  {l.files.map((f, i) => (
                    <button
                      key={f.path}
                      type="button"
                      onClick={() => setFileIdx(i)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        fileIdx === i ? 'bg-seal/10 text-ink' : 'text-muted hover:bg-sunken/50 hover:text-ink'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <FileJson size={13} className={fileIdx === i ? 'text-seal shrink-0' : 'text-faint shrink-0'} />
                        <span className="truncate text-[11px]">{f.path}</span>
                      </span>
                      <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] ${fileIdx === i ? 'bg-seal text-seal-on' : 'bg-sunken text-faint'}`}>
                        {f.tag}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-xl border-l-2 border-seal bg-sunken/40 px-4 py-3 text-xs leading-relaxed text-ink">
                <span className="font-semibold text-seal mr-1.5">{l.files[fileIdx].tag}：</span>
                {l.files[fileIdx].desc}
              </div>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <SpotlightCard className="flex h-full flex-col rounded-[28px] border border-line bg-elevated p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={18} className="text-seal" />
                  <h3 className="text-base font-semibold text-ink">{l.netTitle}</h3>
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-muted">{l.netSub}</p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-sunken px-2 py-1 font-mono text-[10px] text-seal">{l.netRuleAllowlist}</span>
                <button
                  type="button"
                  onClick={runAllTests}
                  className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-[11px] font-medium text-paper hover:bg-seal hover:text-seal-on transition-colors cursor-pointer"
                >
                  <Zap size={11} />
                  {locale === 'zh' ? '全部测试' : 'Run all'}
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {l.netTargets.map((target, i) => {
                  const tested = i in netResults
                  return (
                    <button
                      key={target.url}
                      type="button"
                      onClick={() => setNetResults((prev) => ({ ...prev, [i]: target.allow }))}
                      className={`w-full rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                        tested
                          ? target.allow
                            ? 'border-moss/35 bg-moss/6'
                            : 'border-seal/35 bg-seal/6'
                          : 'border-line bg-paper hover:border-line-strong'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-medium text-ink">{target.label}</span>
                        {tested ? (
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-semibold ${
                              target.allow ? 'text-moss' : 'text-seal'
                            }`}
                          >
                            {target.allow ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                            {target.allow ? '200 OK' : '403'}
                          </span>
                        ) : (
                          <span className="shrink-0 text-[10px] text-faint">test →</span>
                        )}
                      </div>
                      {tested ? <p className="mt-1.5 text-[10px] leading-relaxed text-muted">{target.reason}</p> : null}
                    </button>
                  )
                })}
              </div>

              <p className="mt-auto pt-4 text-[11px] leading-relaxed text-faint">{l.netKeyNote}</p>
            </SpotlightCard>
          </Reveal>
        </div>

        {/* Row 2: Providers + Extensibility */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <SpotlightCard className="h-full rounded-[28px] border border-line bg-elevated p-6 sm:p-7 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Cpu size={18} className="text-seal" />
                  <h3 className="text-lg font-semibold text-ink">{l.providerTitle}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-faint mr-1">{l.protocolsTitle}:</span>
                  {['OpenAI', 'Anthropic', 'Responses'].map((p) => (
                    <span key={p} className="rounded-md border border-line bg-paper px-2 py-0.5 font-mono text-[10px] text-muted">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-muted">{l.providerSub}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {l.presets.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPresetIdx(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                      presetIdx === idx
                        ? 'border-seal bg-seal text-seal-on shadow-sm'
                        : 'border-line bg-paper text-ink hover:border-seal/40'
                    }`}
                  >
                    <span>{p.label}</span>
                    {idx === 11 ? (
                      <Lock size={10} className={presetIdx === idx ? 'text-seal-on' : 'text-moss'} />
                    ) : null}
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-line bg-paper p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {locale === 'zh' ? currentPreset.zh : currentPreset.label}
                    </span>
                    <span className="rounded-full bg-seal/10 px-2 py-0.5 text-[10px] font-medium text-seal">
                      {currentPreset.tag}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-faint">PRESETS[{currentPreset.id}]</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">{currentPreset.note}</p>
              </div>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <SpotlightCard className="h-full rounded-[28px] border border-line bg-elevated p-6 sm:p-7">
              <h3 className="text-lg font-semibold text-ink">{l.extTitle}</h3>
              <div className="mt-5 space-y-5">
                {l.extItems.map((item, i) => {
                  const icons = [Layers, Puzzle, Blocks, PackageOpen]
                  const Icon = icons[i]
                  return (
                    <div key={item.title} className="flex items-start gap-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sunken text-seal">
                        <Icon size={16} />
                      </span>
                      <div>
                        <h4 className="text-sm font-semibold text-ink">{item.title}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-muted">{item.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </SpotlightCard>
          </Reveal>
        </div>

        {/* Row 3: Live 14-theme palette wall */}
        <Reveal delay={0.05}>
          <div className="mt-6 rounded-[28px] border border-line bg-elevated p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-3xl text-ink">{l.themeTitle}</h3>
                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted">{l.themeSub}</p>
              </div>
              <span className="rounded-full bg-seal/10 px-3 py-1.5 font-mono text-[11px] text-seal">{l.themeModesCount}</span>
            </div>

            <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Swatches */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
                {PALETTES.map((p) => {
                  const active = p.id === palette.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPaletteId(p.id)}
                      className={`group flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                        active ? 'border-seal ring-2 ring-seal/20 bg-paper' : 'border-line bg-paper/60 hover:border-line-strong'
                      }`}
                    >
                      <span
                        className="relative flex h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-black/5"
                        style={{ backgroundColor: p.paper }}
                      >
                        <span className="absolute bottom-0 right-0 h-4 w-4 rounded-tl-md" style={{ backgroundColor: p.accent }} />
                        <span className="ml-1.5 mt-1.5 h-1.5 w-4 rounded-full" style={{ backgroundColor: p.inkSoft }} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-ink">
                          {locale === 'zh' ? p.labelZh : p.labelEn}
                        </span>
                        <span className="block font-mono text-[9px] text-faint">{p.accent}</span>
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Live preview + craft list */}
              <div className="lg:col-span-7 space-y-6">
                {/* Live mini workspace */}
                <div
                  className="overflow-hidden rounded-2xl border border-black/10 shadow-xl transition-all duration-500"
                  style={{ backgroundColor: palette.paper, color: palette.ink }}
                >
                  {/* Mini topbar */}
                  <div
                    className="flex items-center justify-between border-b px-4 py-2.5 text-[11px] transition-colors duration-500"
                    style={{ borderColor: palette.deep, backgroundColor: palette.card }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: palette.accent }} />
                      <span className="font-semibold" style={{ color: palette.inkStrong }}>
                        Unyra · {locale === 'zh' ? palette.labelZh : palette.labelEn}
                      </span>
                    </div>
                    <span className="font-mono text-[10px]" style={{ color: palette.inkSoft }}>
                      data-theme=&quot;{palette.id}&quot;
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-[130px_1fr]">
                    {/* Mini sidebar */}
                    <div
                      className="hidden border-r p-3 space-y-2 text-[10px] sm:block transition-colors duration-500"
                      style={{ borderColor: palette.deep, color: palette.inkSoft }}
                    >
                      <div className="font-semibold" style={{ color: palette.inkStrong }}>
                        {locale === 'zh' ? '目标拓扑' : 'Goal graph'}
                      </div>
                      <div
                        className="rounded-md px-2 py-1 font-medium"
                        style={{ backgroundColor: palette.deep, color: palette.accent }}
                      >
                        {locale === 'zh' ? '细胞代谢路线' : 'Metabolism route'}
                      </div>
                      <div className="pl-2 py-1">{locale === 'zh' ? '· 糖酵解讲义' : '· Glycolysis'}</div>
                      <div className="pl-2 py-1">{locale === 'zh' ? '· 交互实验室' : '· Super lab'}</div>
                      <div className="pl-2 py-1">{locale === 'zh' ? '· 开卷查漏' : '· Open check'}</div>
                    </div>

                    {/* Mini doc */}
                    <div className="p-4 sm:p-5 space-y-3">
                      <div className="font-display text-xl font-bold" style={{ color: palette.inkStrong }}>
                        {locale === 'zh' ? '糖酵解与能量收束' : 'Glycolysis & energy yield'}
                      </div>
                      <div
                        className="rounded-xl border-l-[3px] p-3 text-xs transition-colors duration-500"
                        style={{ backgroundColor: palette.card, borderColor: palette.accent, color: palette.ink }}
                      >
                        <span className="font-semibold" style={{ color: palette.accent }}>
                          {locale === 'zh' ? '概念卡 · Concept' : 'Concept card'}
                        </span>
                        <p className="mt-1 leading-relaxed" style={{ color: palette.inkSoft }}>
                          {locale === 'zh'
                            ? '在细胞质基质中完成，无需氧气即可为细胞快速提供 ATP。'
                            : 'Occurs in the cytosol and rapidly supplies ATP without oxygen.'}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="rounded-lg px-3 py-1.5 text-[11px] font-medium text-white transition-colors duration-500"
                          style={{ backgroundColor: palette.accent }}
                        >
                          {locale === 'zh' ? '开始开卷自测' : 'Start open-book'}
                        </span>
                        <span
                          className="rounded-lg border px-3 py-1.5 font-mono text-[11px]"
                          style={{ borderColor: palette.deep, backgroundColor: palette.card, color: palette.inkSoft }}
                        >
                          2 NADH · 2 ATP
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Desktop craft details */}
                <div>
                  <h4 className="text-sm font-semibold text-ink">{l.desktopCraftTitle}</h4>
                  <div className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                    {l.desktopCraft.map((item) => (
                      <div key={item} className="flex items-start gap-2 text-xs leading-relaxed text-muted">
                        <ArrowUpRight size={12} className="mt-0.5 shrink-0 text-seal" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

      </div>
    </section>
  )
}
