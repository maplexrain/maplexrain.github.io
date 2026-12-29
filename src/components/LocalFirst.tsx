import { useState } from 'react'
import { motion } from 'motion/react'
import { useI18n } from '../i18n'
import { PALETTES } from '../data/palettes'
import { SectionHeader } from './ui/SectionHeader'
import { EASE } from './ui/motion'

/** 03 · 本地优先：磁盘格式、出站白名单、模型预设、扩展与配色 */
export function LocalFirst() {
  const { t, locale } = useI18n()
  const d = t.local
  const [file, setFile] = useState(0)
  const [net, setNet] = useState<Record<number, 'idle' | 'ok' | 'blocked'>>({})
  const [provider, setProvider] = useState('deepseek')
  const [palette, setPalette] = useState(PALETTES[0].id)

  const runAll = () => {
    d.netTargets.forEach((_, i) => {
      window.setTimeout(() => {
        setNet((prev) => ({ ...prev, [i]: d.netTargets[i].allow ? 'ok' : 'blocked' }))
      }, i * 140)
    })
  }

  const currentPreset = d.presets.find((p) => p.id === provider) ?? d.presets[0]
  const pal = PALETTES.find((p) => p.id === palette) ?? PALETTES[0]

  return (
    <section id="local" className="border-b border-line">
      <div className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <SectionHeader
          index={d.index}
          kicker={d.kicker}
          lines={[
            d.titleA,
            <span key="accent" className="text-accent">
              {d.titleAccent}
            </span>,
          ]}
          subtitle={d.subtitle}
        />
      </div>

      <div className="grid border-t border-line lg:grid-cols-12">
        {/* 磁盘目录树 */}
        <div className="border-b border-line lg:col-span-7 lg:border-r lg:border-b-0">
          <div className="border-b border-line px-4 py-3">
            <p className="text-[13px] font-medium text-ink">{d.diskTitle}</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{d.diskSub}</p>
          </div>

          <div className="px-4 py-3">
            <p className="mono-label">{d.treeRoot}</p>
            <div className="mt-2 border border-line">
              {d.files.map((entry, i) => {
                const on = file === i
                return (
                  <button
                    key={entry.path}
                    type="button"
                    onClick={() => setFile(i)}
                    className={`block w-full border-b border-line px-3 py-2.5 text-left transition-colors last:border-b-0 ${
                      on ? 'bg-panel' : 'hover:bg-panel/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`h-1.5 w-1.5 shrink-0 ${on ? 'bg-accent' : 'bg-line-strong'}`} />
                      <span className="flex-1 truncate font-mono text-[12px] text-ink">{entry.path}</span>
                      <span className="mono-label shrink-0">{entry.tag}</span>
                    </div>
                    {on && <p className="mt-2 pl-4 text-[12px] leading-relaxed text-muted">{entry.desc}</p>}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* 出站白名单 */}
        <div className="border-b border-line lg:col-span-5">
          <div className="border-b border-line px-4 py-3">
            <p className="text-[13px] font-medium text-ink">{d.netTitle}</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{d.netSub}</p>
          </div>

          <div className="px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="mono-label">{d.netTestHint}</span>
              <button
                type="button"
                onClick={runAll}
                className="mono-label shrink-0 border border-line-strong px-2.5 py-1 text-ink transition-colors hover:border-ink"
              >
                {t.ui.testAll}
              </button>
            </div>

            <div className="mt-3 border border-line">
              {d.netTargets.map((target, i) => {
                const state = net[i] ?? 'idle'
                return (
                  <button
                    key={target.url}
                    type="button"
                    onClick={() => setNet((prev) => ({ ...prev, [i]: target.allow ? 'ok' : 'blocked' }))}
                    className="block w-full border-b border-line px-3 py-2.5 text-left transition-colors last:border-b-0 hover:bg-panel/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex-1 truncate text-[12px] text-ink">{target.label}</span>
                      <span
                        className={`mono-label shrink-0 ${
                          state === 'ok' ? 'text-ok' : state === 'blocked' ? 'text-accent' : ''
                        }`}
                      >
                        {state === 'ok' ? '200' : state === 'blocked' ? '403' : '···'}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-mono text-[11px] text-faint">{target.url}</p>
                    {state !== 'idle' && (
                      <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                        {state === 'ok' ? d.netAllowedLabel : d.netBlockedLabel} · {target.reason}
                      </p>
                    )}
                  </button>
                )
              })}
            </div>

            <p className="mono-label mt-3">{d.netRuleAllowlist}</p>
            <p className="mt-2 text-[12px] leading-relaxed text-faint">{d.netKeyNote}</p>
          </div>
        </div>
      </div>

      {/* 模型预设 */}
      <div className="border-t border-line">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-4 py-3">
          <div>
            <p className="text-[13px] font-medium text-ink">{d.providerTitle}</p>
            <p className="mt-1.5 max-w-[70ch] text-[12px] leading-relaxed text-muted">{d.providerSub}</p>
          </div>
          <span className="mono-label">{d.clickProviderHint}</span>
        </div>

        <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {d.presets.map((preset) => {
            const on = provider === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setProvider(preset.id)}
                className={`bg-bg px-3 py-3 text-left transition-colors ${on ? 'bg-panel' : 'hover:bg-panel/60'}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 ${on ? 'bg-accent' : 'bg-line-strong'}`} />
                  <span className="flex-1 truncate font-mono text-[11px] text-faint">{preset.id}</span>
                  <span className="mono-label">{preset.tag}</span>
                </div>
                <p className="mt-2 truncate text-[13px] text-ink">{preset.label}</p>
                <p className="mt-0.5 truncate text-[12px] text-faint">{preset.zh}</p>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-3">
          <span className="mono-label text-accent">{currentPreset.label}</span>
          <span className="text-[12px] text-muted">{currentPreset.note}</span>
          <div className="ml-auto flex items-center gap-2">
            <span className="mono-label">{d.protocolsTitle}</span>
            {['OpenAI', 'Anthropic', 'Responses'].map((protocol) => (
              <span key={protocol} className="mono-label border border-line px-2 py-1">
                {protocol}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 扩展 + 配色 */}
      <div className="grid border-t border-line lg:grid-cols-12">
        <div className="border-b border-line lg:col-span-6 lg:border-r lg:border-b-0">
          <div className="border-b border-line px-4 py-3">
            <p className="text-[13px] font-medium text-ink">{d.extTitle}</p>
          </div>
          <ol>
            {d.extItems.map((item, i) => (
              <li key={item.title} className="border-b border-line px-4 py-3 last:border-b-0">
                <div className="flex items-baseline gap-3">
                  <span className="mono-label">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-[13px] text-ink">{item.title}</p>
                </div>
                <p className="mt-1.5 pl-7 text-[12px] leading-relaxed text-muted">{item.desc}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-6">
          <div className="border-b border-line px-4 py-3">
            <p className="text-[13px] font-medium text-ink">{d.themeTitle}</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{d.themeSub}</p>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-7 gap-px bg-line">
              {PALETTES.map((item) => {
                const on = palette === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPalette(item.id)}
                    aria-label={locale === 'zh' ? item.labelZh : item.labelEn}
                    title={locale === 'zh' ? item.labelZh : item.labelEn}
                    className="group relative aspect-square bg-bg p-1"
                  >
                    <span className="block h-full w-full" style={{ background: item.paper }}>
                      <span className="block h-1/3 w-full" style={{ background: item.accent }} />
                    </span>
                    {on && <span className="absolute inset-0 border border-accent" />}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 border border-line p-4" style={{ background: pal.paper }}>
              <div className="border p-3" style={{ background: pal.card, borderColor: pal.inkSoft }}>
                <p className="text-[13px] font-medium" style={{ color: pal.inkStrong }}>
                  {locale === 'zh' ? pal.labelZh : pal.labelEn}
                </p>
                <p className="mt-1 text-[12px]" style={{ color: pal.inkSoft }}>
                  paper {pal.paper} · deep {pal.deep}
                </p>
                <span
                  className="mt-3 inline-block px-2.5 py-1 font-mono text-[11px]"
                  style={{ background: pal.accent, color: pal.card }}
                >
                  accent {pal.accent}
                </span>
              </div>
            </div>

            <p className="mono-label mt-3">{d.themeModesCount}</p>
          </div>
        </div>
      </div>

      {/* 桌面细节 */}
      <div className="border-t border-line">
        <div className="border-b border-line px-4 py-3">
          <p className="text-[13px] font-medium text-ink">{d.desktopCraftTitle}</p>
        </div>
        <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
          {d.desktopCraft.map((item, i) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-6% 0px' }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.06, ease: EASE }}
              className="bg-bg px-4 py-3"
            >
              <span className="mono-label">{String(i + 1).padStart(2, '0')}</span>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{item}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
