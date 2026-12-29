import { useState } from 'react'
import { ArrowUpRight, Check, Download } from 'lucide-react'
import { useI18n } from '../i18n'
import { useGitHubRepo } from '../hooks/useGitHubRepo'
import { Fade, Magnetic, MaskLine } from './ui/motion'

/** 下载区：版本直链、四步上手、如实说明与社区入口 */
export function DownloadCta() {
  const { t } = useI18n()
  const d = t.download
  const repo = useGitHubRepo()
  const [copied, setCopied] = useState(false)

  const copyQQ = () => {
    navigator.clipboard?.writeText('851412626').catch(() => undefined)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <section id="download" className="border-b border-line">
      <div className="grid lg:grid-cols-12">
        <div className="border-b border-line p-5 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-12">
          <span className="mono-label text-accent">{d.kicker}</span>
          <h2 className="mt-5 font-display text-[34px] leading-[1.06] font-medium tracking-[-0.035em] sm:text-[46px] lg:text-[56px]">
            <MaskLine>{d.titleA}</MaskLine>
            <MaskLine delay={0.09}>
              <span className="text-accent">{d.titleAccent}</span>
            </MaskLine>
          </h2>
          <Fade delay={0.16}>
            <p className="mt-6 max-w-[52ch] text-[15px] leading-[1.8] text-muted">{d.subtitle}</p>
          </Fade>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href={repo.downloadUrl}
                className="inline-flex h-12 items-center gap-2.5 bg-accent px-6 text-sm font-medium text-accent-ink transition-transform duration-150 active:scale-[0.985]"
              >
                <Download size={15} />
                {d.downloadBtn} · {repo.tag}
              </a>
            </Magnetic>
            <a
              href="https://github.com/maplexrain/unyra/releases"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex h-12 items-center gap-2 border border-line-strong px-5 text-sm text-ink transition-colors hover:border-ink"
            >
              {d.allReleases}
              <ArrowUpRight
                size={14}
                className="text-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>

          <p className="mono-label mt-6">{d.openSourceNote}</p>
        </div>

        <div className="lg:col-span-5">
          <div className="border-b border-line px-5 py-3 sm:px-8">
            <span className="mono-label">{d.stepsTitle}</span>
          </div>
          <ol>
            {d.steps.map((step, i) => (
              <li key={step.title} className="border-b border-line px-5 py-4 last:border-b-0 sm:px-8">
                <div className="flex items-baseline gap-3">
                  <span className="mono-label text-accent">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-[13px] font-medium text-ink">{step.title}</p>
                </div>
                <p className="mt-1.5 pl-7 text-[12px] leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="grid border-t border-line sm:grid-cols-2">
        <div className="border-b border-line p-5 sm:border-r sm:border-b-0 sm:p-8">
          <p className="text-[13px] font-medium text-ink">{d.smartScreenTitle}</p>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">{d.smartScreenBody}</p>
        </div>
        <div className="p-5 sm:p-8">
          <p className="text-[12px] leading-relaxed text-muted">{d.platformNote}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
        <a
          href="https://github.com/maplexrain/unyra"
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between bg-bg px-4 py-3 text-[12px] text-ink transition-colors hover:bg-panel"
        >
          {d.github}
          <ArrowUpRight size={13} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <a
          href="https://github.com/maplexrain/unyra/issues"
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between bg-bg px-4 py-3 text-[12px] text-ink transition-colors hover:bg-panel"
        >
          {d.issues}
          <ArrowUpRight size={13} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <a
          href="https://github.com/maplexrain/unyra/releases"
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between bg-bg px-4 py-3 text-[12px] text-ink transition-colors hover:bg-panel"
        >
          {d.releases}
          <ArrowUpRight size={13} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <button
          type="button"
          onClick={copyQQ}
          className="flex items-center justify-between bg-bg px-4 py-3 text-left text-[12px] text-ink transition-colors hover:bg-panel"
        >
          <span>
            {d.qq} · 851412626
            <span className="mono-label ml-2">{copied ? d.copied : d.qqHint}</span>
          </span>
          {copied ? <Check size={13} className="text-ok" /> : <ArrowUpRight size={13} className="text-faint" />}
        </button>
        <a
          href="https://space.bilibili.com/234503788"
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between bg-bg px-4 py-3 text-[12px] text-ink transition-colors hover:bg-panel"
        >
          {d.bilibili}
          <ArrowUpRight size={13} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <a
          href="https://github.com/maplexrain/unyra/blob/main/LICENSE"
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between bg-bg px-4 py-3 text-[12px] text-ink transition-colors hover:bg-panel"
        >
          {d.license}
          <ArrowUpRight size={13} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </section>
  )
}
