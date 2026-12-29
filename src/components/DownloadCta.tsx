import { ArrowUpRight, Download, KeyRound } from 'lucide-react'
import { useI18n } from '../i18n'
import { useGitHubRepo } from '../hooks/useGitHubRepo'
import { Rise } from './ui/motion'

export function DownloadCta() {
  const { t } = useI18n()
  const d = t.download
  const { downloadUrl, releaseUrl, version } = useGitHubRepo()

  return (
    <section id="download" className="relative py-24 sm:py-36">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <Rise>
          <h2 className="text-[34px] leading-[1.2] font-semibold tracking-[-0.025em] text-ink-strong sm:text-[50px]">
            <span className="block">{d.titleA}</span>
            <span className="mt-1 block text-accent-deep">{d.titleB}</span>
          </h2>
        </Rise>

        <Rise delay={0.08}>
          <p className="mx-auto mt-6 max-w-xl text-[16.5px] leading-[1.85] text-muted">{d.sub}</p>
        </Rise>

        <Rise delay={0.14}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a href={downloadUrl} className="btn-ink">
              <Download size={18} />
              <span>{d.downloadBtn}</span>
            </a>
            <a
              href="https://github.com/maplexrain/unyra"
              target="_blank"
              rel="noreferrer"
              className="btn-soft"
            >
              <span>{d.githubBtn}</span>
              <ArrowUpRight size={16} />
            </a>
          </div>
          <p className="mt-4 text-xs text-faint">
            <a href={releaseUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-accent">
              v{version} · Windows x64 · {d.allReleases}
            </a>
          </p>
        </Rise>

        <Rise delay={0.2}>
          <div className="soft-card mx-auto mt-14 max-w-lg px-6 py-6">
            <p className="flex items-center justify-center gap-2 text-xs font-medium text-muted">
              <KeyRound size={13} className="text-accent" />
              {d.keyLinksTitle}
            </p>
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm font-semibold">
              <a
                href="https://platform.deepseek.com/top_up"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-accent-deep transition-opacity hover:opacity-75"
              >
                {d.topUp}
                <ArrowUpRight size={14} />
              </a>
              <a
                href="https://platform.deepseek.com/api_keys"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-accent-deep transition-opacity hover:opacity-75"
              >
                {d.createKey}
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </Rise>
      </div>
    </section>
  )
}
