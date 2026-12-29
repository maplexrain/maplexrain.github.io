import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Download, Github, MessageCircle, PlaySquare, Scale, ShieldAlert, Users } from 'lucide-react'
import { useI18n } from '@/i18n'
import { useGitHubRepo } from '@/hooks/useGitHubRepo'
import { Magnetic } from './ui/Magnetic'
import { Reveal } from './ui/Reveal'

const GITHUB = 'https://github.com/maplexrain/unyra'
const QQ_GROUP = '851412626'

export function DownloadCta() {
  const { t } = useI18n()
  const d = t.download
  const repo = useGitHubRepo()
  const [copied, setCopied] = useState(false)

  const copyQq = async () => {
    try {
      await navigator.clipboard.writeText(QQ_GROUP)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      {/* Background accent glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[600px] blur-3xl opacity-80"
        style={{ background: 'radial-gradient(ellipse 55% 50% at 50% 20%, var(--glow) 0%, transparent 70%)' }}
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="overflow-hidden rounded-[36px] border border-line bg-elevated p-6 shadow-[var(--shadow-soft)] sm:p-12 lg:p-16">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <Reveal>
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-seal">{d.kicker}</span>
                <h2 className="mt-5 font-display text-4xl leading-[1.14] text-ink sm:text-5xl lg:text-6xl">
                  {d.titleA}{' '}
                  <em className="italic text-seal font-serif">{d.titleAccent}</em>
                </h2>
                <p className="mt-6 max-w-xl text-sm leading-[1.85] text-muted sm:text-base">{d.subtitle}</p>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="mt-9 flex flex-wrap items-center gap-5">
                  <Magnetic strength={0.18}>
                    <a
                      href={repo.downloadUrl}
                      className="inline-flex items-center gap-3 rounded-full bg-seal px-7 py-4 text-base font-semibold text-seal-on shadow-lg hover:bg-seal-strong transition-colors"
                    >
                      <Download size={19} />
                      <span>
                        {d.downloadBtn} <span className="font-mono">v{repo.version}</span>
                      </span>
                    </a>
                  </Magnetic>
                  <a
                    href="https://github.com/maplexrain/unyra/releases"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-seal transition-colors"
                  >
                    {d.allReleases}
                    <ArrowUpRight size={14} />
                  </a>
                </div>
                <p className="mt-4 text-xs text-faint">{d.openSourceNote}</p>
              </Reveal>

              {/* SmartScreen & platform honesty notes */}
              <Reveal delay={0.15}>
                <div className="mt-9 space-y-3">
                  <div className="rounded-2xl border border-ochre/30 bg-ochre/8 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                      <ShieldAlert size={15} className="text-ochre" />
                      {d.smartScreenTitle}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-muted">{d.smartScreenBody}</p>
                  </div>
                  <p className="px-1 text-[11px] leading-relaxed text-faint">{d.platformNote}</p>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={0.1}>
                <div className="rounded-3xl border border-line bg-paper/80 p-6 sm:p-7">
                  <h3 className="font-display text-2xl text-ink">{d.stepsTitle}</h3>
                  <ol className="mt-6 space-y-5">
                    {d.steps.map((step, i) => (
                      <li key={step.title} className="flex items-start gap-4">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-seal/30 bg-seal/8 font-mono text-xs font-semibold text-seal">
                          0{i + 1}
                        </span>
                        <div>
                          <h4 className="text-sm font-semibold text-ink">{step.title}</h4>
                          <p className="mt-1 text-xs leading-relaxed text-muted">{step.body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>

              <Reveal delay={0.16}>
                <div className="mt-5 rounded-3xl border border-line bg-paper/80 p-6">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-faint">{d.linksTitle}</h3>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <a
                      href={GITHUB}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-xl border border-line bg-elevated px-3 py-2.5 text-xs font-medium text-ink hover:border-seal/40 hover:text-seal transition-colors"
                    >
                      <Github size={14} />
                      {d.github}
                    </a>
                    <a
                      href={`${GITHUB}/issues`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-xl border border-line bg-elevated px-3 py-2.5 text-xs font-medium text-ink hover:border-seal/40 hover:text-seal transition-colors"
                    >
                      <MessageCircle size={14} />
                      {d.issues}
                    </a>
                    <button
                      type="button"
                      onClick={copyQq}
                      title={d.qqHint}
                      className="flex items-center gap-2 rounded-xl border border-line bg-elevated px-3 py-2.5 text-left text-xs font-medium text-ink hover:border-seal/40 hover:text-seal transition-colors cursor-pointer"
                    >
                      {copied ? <Check size={14} className="text-moss" /> : <Users size={14} />}
                      <span>{copied ? d.copied : `${d.qq} ${QQ_GROUP}`}</span>
                    </button>
                    <a
                      href="https://space.bilibili.com/234503788"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-xl border border-line bg-elevated px-3 py-2.5 text-xs font-medium text-ink hover:border-seal/40 hover:text-seal transition-colors"
                    >
                      <PlaySquare size={14} />
                      {d.bilibili}
                    </a>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[11px] text-faint">
                    <span className="inline-flex items-center gap-1.5">
                      <Scale size={12} />
                      {d.license}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Copy size={10} /> QQ {QQ_GROUP}
                    </span>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
