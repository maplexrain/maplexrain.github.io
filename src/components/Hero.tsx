import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowUpRight, Download, Github, Star } from 'lucide-react'
import { useI18n } from '@/i18n'
import { useGitHubRepo } from '@/hooks/useGitHubRepo'
import { Magnetic } from './ui/Magnetic'
import { HeroGraph } from './HeroGraph'

const GITHUB_URL = 'https://github.com/maplexrain/unyra'

function formatStars(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

export function Hero() {
  const { t } = useI18n()
  const repo = useGitHubRepo()
  const reduced = useReducedMotion()

  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 lg:pt-40 lg:pb-20">
      {/* Ambient background layers */}
      <div className="pointer-events-none absolute inset-0 dot-grid-fade" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[620px] w-[620px] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--glow) 0%, transparent 68%)' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 xl:gap-14">
          {/* Left editorial copy */}
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3"
            >
              <a
                href={repo.releaseUrl}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-full border border-seal/25 bg-seal/5 px-3 py-1.5 text-xs font-medium text-seal hover:bg-seal/10 transition-colors"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-seal opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-seal" />
                </span>
                <span className="font-mono font-semibold">v{repo.version}</span>
                <span className="text-seal/70">·</span>
                <span>{t.hero.versionPrefix}</span>
                <ArrowUpRight size={12} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              {repo.stars !== null ? (
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated/70 px-3 py-1.5 font-mono text-xs text-muted hover:text-ink transition-colors"
                >
                  <Star size={12} className="text-ochre" fill="currentColor" />
                  {formatStars(repo.stars)} {t.hero.starsSuffix}
                </a>
              ) : null}

              <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
                {t.hero.eyebrow}
              </span>
            </motion.div>

            <h1 className="mt-8 font-display text-[46px] leading-[1.12] tracking-tight text-ink sm:text-[62px] lg:text-[66px] xl:text-[76px]">
              <motion.span
                className="block"
                initial={reduced ? false : { opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                {t.hero.titleA}
              </motion.span>
              <motion.span
                className="block"
                initial={reduced ? false : { opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <span>{t.hero.titleB}</span>{' '}
                <span className="relative inline-block">
                  <em className="italic text-seal font-serif">{t.hero.titleAccent}</em>
                  <svg
                    viewBox="0 0 300 14"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full text-seal/65"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M4 10C68 2.5 176 2 296 8.5"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.1, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                </span>
                {t.hero.titleEnd}
              </motion.span>
            </h1>

            <motion.p
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 max-w-xl text-[15px] leading-[1.85] text-muted sm:text-[17px]"
            >
              {t.hero.subtitle}
            </motion.p>

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Magnetic strength={0.18}>
                <a
                  href={repo.downloadUrl}
                  className="group inline-flex items-center gap-3 rounded-full bg-seal px-7 py-3.5 text-[15px] font-semibold text-seal-on shadow-[0_16px_32px_-14px_var(--glow)] transition-colors hover:bg-seal-strong"
                >
                  <Download size={18} className="transition-transform duration-300 group-hover:translate-y-0.5" />
                  <span>{t.hero.primaryCta}</span>
                </a>
              </Magnetic>

              <Magnetic strength={0.18}>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2.5 rounded-full border border-line-strong bg-elevated/80 px-6 py-3.5 text-[14px] font-medium text-ink backdrop-blur hover:border-ink/40 hover:bg-elevated transition-colors"
                >
                  <Github size={17} />
                  <span>{t.hero.secondaryCta}</span>
                  <ArrowUpRight size={14} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
                </a>
              </Magnetic>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-faint"
            >
              <span>{t.hero.versionMeta}</span>
              <span className="hidden sm:inline">·</span>
              <span>{t.hero.liveRelease}</span>
            </motion.div>
          </div>

          {/* Right interactive topology */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 36, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.95, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeroGraph />
          </motion.div>
        </div>

        {/* Facts bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mt-16 grid grid-cols-2 gap-6 border-t border-line pt-8 lg:grid-cols-4 lg:gap-10"
        >
          {t.hero.facts.map((f) => (
            <div key={f.label} className="flex flex-col gap-1">
              <span className="font-display text-3xl tracking-tight text-ink sm:text-4xl">{f.value}</span>
              <span className="text-xs leading-relaxed text-muted sm:text-[13px]">{f.label}</span>
            </div>
          ))}
          <div className="hidden items-end justify-end lg:flex">
            <a href="#why" className="inline-flex items-center gap-2 text-xs text-faint hover:text-seal transition-colors">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line">
                <ArrowDown size={14} />
              </span>
            </a>
          </div>
        </motion.div>
      </div>

      {/* Keyword marquee */}
      <div className="marquee-wrap mt-14 overflow-hidden border-y border-line bg-sunken/40 py-3.5">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {t.hero.marquee.map((word) => (
                <span key={`${dup}-${word}`} className="flex items-center text-xs font-medium tracking-wide text-muted sm:text-[13px]">
                  <span className="px-5">{word}</span>
                  <span className="text-seal/70 text-[10px]">◆</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
