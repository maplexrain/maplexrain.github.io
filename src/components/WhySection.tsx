import { ArrowRight, FileText, FolderTree, GitBranch, Link2, MessageSquareDashed, Network, Sparkles } from 'lucide-react'
import { useI18n } from '@/i18n'
import { SectionHeading } from './ui/SectionHeading'
import { Reveal } from './ui/Reveal'
import { SpotlightCard } from './ui/SpotlightCard'

export function WhySection() {
  const { t } = useI18n()

  return (
    <section id="why" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          index={t.why.index}
          kicker={t.why.kicker}
          titleA={t.why.titleA}
          titleB={t.why.titleB}
          breakAfterA
          subtitle={t.why.subtitle}
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Left: typical chat */}
          <Reveal>
            <SpotlightCard className="h-full rounded-[28px] border border-line bg-sunken/45 p-6 sm:p-9 flex flex-col">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <MessageSquareDashed size={18} className="text-faint" />
                  <h3 className="text-lg font-semibold text-muted">{t.why.chatTitle}</h3>
                </div>
                <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-faint">
                  {t.why.chatBadge}
                </span>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                {t.why.chatBubbles.map((b, i) =>
                  b.role === 'ghost' ? (
                    <div
                      key={i}
                      className="mx-auto mt-2 rounded-xl border border-dashed border-line-strong px-4 py-2.5 text-xs text-faint"
                    >
                      {b.text}
                    </div>
                  ) : (
                    <div
                      key={i}
                      className={`max-w-[86%] rounded-2xl border border-line bg-elevated/70 px-4 py-2.5 text-sm text-muted ${
                        b.role === 'user' ? 'self-end' : 'self-start'
                      }`}
                      style={{ opacity: 1 - i * 0.14 }}
                    >
                      {b.text}
                    </div>
                  ),
                )}
              </div>

              <ul className="mt-8 space-y-3 border-t border-line pt-6 text-sm text-muted">
                {t.why.chatCons.map((c) => (
                  <li key={c} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-3 shrink-0 bg-faint/60 rounded-full" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </Reveal>

          {/* Right: Unyra topology */}
          <Reveal delay={0.1}>
            <SpotlightCard className="relative h-full overflow-hidden rounded-[28px] border border-seal/25 bg-elevated p-6 shadow-[var(--shadow-soft)] sm:p-9 flex flex-col">
              <div
                className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl"
                style={{ background: 'radial-gradient(circle, var(--glow) 0%, transparent 70%)' }}
              />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Network size={18} className="text-seal" />
                  <h3 className="text-lg font-semibold text-ink">{t.why.unyraTitle}</h3>
                </div>
                <span className="rounded-full bg-seal/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-seal">
                  {t.why.unyraBadge}
                </span>
              </div>

              <div className="relative mt-8 rounded-2xl border border-line bg-paper/80 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-seal text-xs font-bold text-seal-on">归</span>
                  {t.why.unyraTree.root}
                </div>
                <div className="ml-3 mt-3 flex items-center gap-2 border-l-2 border-seal/30 pl-4 text-xs text-seal font-medium">
                  <GitBranch size={13} />
                  {t.why.unyraTree.route}
                </div>
                <div className="ml-8 mt-3 grid grid-cols-1 gap-2 border-l border-dashed border-line-strong pl-4 sm:grid-cols-2 sm:border-l-0 sm:pl-0">
                  {t.why.unyraTree.items.map((f) => (
                    <div
                      key={f}
                      className="flex items-center gap-2 rounded-lg border border-line bg-elevated px-2.5 py-2 font-mono text-[11px] text-ink transition-colors hover:border-seal/40"
                    >
                      <FileText size={12} className="shrink-0 text-moss" />
                      <span className="truncate">{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <ul className="relative mt-8 space-y-3.5 border-t border-line pt-6 text-sm text-ink">
                {t.why.unyraPros.map((c) => (
                  <li key={c} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-seal/10 text-seal">
                      <ArrowRight size={11} />
                    </span>
                    <span className="leading-relaxed">{c}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </Reveal>
        </div>

        {/* 4 pillars */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.why.pillars.map((p, i) => (
            <Reveal key={p.title} delay={0.08 * i}>
              <SpotlightCard className="group h-full rounded-3xl border border-line bg-elevated/80 p-6 hover:border-seal/30 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-sunken px-2 py-1 font-mono text-[11px] font-medium text-seal">
                    {p.tag}
                  </span>
                  {i === 0 ? (
                    <Link2 size={15} className="text-faint group-hover:text-seal transition-colors" />
                  ) : i === 1 ? (
                    <FolderTree size={15} className="text-faint group-hover:text-seal transition-colors" />
                  ) : i === 2 ? (
                    <Sparkles size={15} className="text-faint group-hover:text-seal transition-colors" />
                  ) : (
                    <FileText size={15} className="text-faint group-hover:text-seal transition-colors" />
                  )}
                </div>
                <h3 className="mt-5 font-display text-2xl leading-snug text-ink">{p.title}</h3>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">{p.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
