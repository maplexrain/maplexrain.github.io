/**
 * 桌面端文档阅读视图的展示层原样移植（纯展示、本地假数据驱动，不含 Electron / store 依赖）：
 * - SideRail / RailButton：E:\unyra\src\components\learn\surface\SideRail.tsx（尺寸 40 / 28、直角、ACTIVE 样式）
 * - DocBody / EmptyTeachingDoc：E:\unyra\src\components\learn\note\DocBody.tsx（滚动层、空态与生成中 WaveBars 占位）
 * - NodeNote header：E:\unyra\src\components\learn\NodeNote.tsx（居中标题 + 标签与更新时间元信息行）
 * - LearnConceptIndex：E:\unyra\src\components\learn\note\LearnConceptIndex.tsx（正文下方 learn 概念索引）
 */
import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { BookOpen, Brain, Crosshair, Eye, ListTree, Network, PenLine, Sparkles } from 'lucide-react'
import { useI18n } from '../../i18n'
import { appT } from './appT'
import WaveBars from './WaveBars'
import './unyra-app.css'

export const SIDE_RAIL_W = 40

const RAIL_SHELL =
  'no-print relative z-30 flex h-full shrink-0 flex-col items-center gap-1 border-r border-line/70 bg-card/95 py-2 backdrop-blur-sm select-none'
const RAIL_BASE = 'relative flex h-7 w-7 items-center justify-center rounded-none border transition disabled:cursor-not-allowed'
const RAIL_IDLE = 'border-transparent text-ink-soft hover:bg-line/50 hover:text-ink'
const RAIL_ACTIVE = 'border-seal/50 bg-seal/15 text-seal shadow-xs'

export function RailButton({
  title,
  active = false,
  disabled = false,
  expanded,
  pressed,
  activeClassName,
  className = '',
  onClick,
  onMouseEnter,
  onMouseLeave,
  children,
  testId,
}: {
  title: string
  active?: boolean
  disabled?: boolean
  expanded?: boolean
  pressed?: boolean
  activeClassName?: string
  className?: string
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  children: ReactNode
  testId?: string
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      data-testid={testId}
      aria-pressed={pressed}
      aria-expanded={expanded}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`${RAIL_BASE} ${disabled ? 'disabled:opacity-35 border-transparent text-ink-faint/60' : active ? (activeClassName ?? RAIL_ACTIVE) : RAIL_IDLE} ${className}`}
    >
      {children}
    </button>
  )
}

export interface ConceptIndexEntry {
  id?: string
  term: string
  hint: string
}

export function LearnConceptIndex({
  entries,
  knownTerms,
  onOpen,
}: {
  entries: ConceptIndexEntry[]
  knownTerms: ReadonlySet<string>
  onOpen: (entry: ConceptIndexEntry) => void
}) {
  const { locale } = useI18n()
  if (!entries.length) return null
  return (
    <section className="moji-learn-index mt-7 border-t border-line/70 pt-4" aria-label={appT(locale, 'Concept index')}>
      <div className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
        <ListTree size={14} className="text-seal" />
        <span className="text-[11px] font-semibold tracking-[0.08em] text-ink-soft">{appT(locale, 'Concept index')}</span>
        <span className="rounded-full bg-seal/10 px-1.5 py-0.5 text-[10px] font-medium text-seal">
          {entries.length}
        </span>
        <span className="ml-auto text-[10.5px] text-ink-faint">
          {locale === 'zh' ? '点击在右侧生成或打开讲解' : 'Click to generate or open on the right'}
        </span>
      </div>
      <ol className="grid grid-cols-1 gap-1.5">
        {entries.map((entry, index) => {
          const known = knownTerms.has(entry.id ?? entry.term)
          return (
            <li key={entry.term}>
              <button
                type="button"
                onClick={() => onOpen(entry)}
                title={entry.hint || entry.term}
                className="group flex w-full cursor-pointer items-start gap-2 rounded-lg border border-line/60 bg-paper/50 px-2.5 py-2 text-left transition hover:border-seal/40 hover:bg-seal/[0.04]"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-seal/10 text-[10px] font-semibold tabular-nums text-seal">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[12.5px] font-medium text-ink group-hover:text-seal-deep">
                      {entry.term}
                    </span>
                  </span>
                  {entry.hint && (
                    <span className="mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed text-ink-faint">
                      {entry.hint}
                    </span>
                  )}
                </span>
                <span
                  className={
                    known
                      ? 'mt-0.5 shrink-0 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[9.5px] font-medium text-emerald-700'
                      : 'mt-0.5 shrink-0 rounded-full bg-seal/10 px-1.5 py-0.5 text-[9.5px] font-medium text-seal'
                  }
                >
                  {appT(locale, known ? 'Created' : 'To create')}
                </span>
                <Crosshair
                  size={12}
                  className="mt-1 shrink-0 text-ink-faint transition group-hover:text-seal"
                />
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/**
 * EmptyTeachingDoc —— 逐行复刻自 note/DocBody.tsx 274–364 行。
 * pending=true 时即桌面端文档生成中的真实过场视图（WaveBars + 编写文案 + 静态排版占位框）。
 */
export function EmptyTeachingDoc({
  pending,
  onGenerate,
  onManualWrite,
  emptyDescription,
  generateLabel,
}: {
  pending?: boolean
  onGenerate?: () => void
  onManualWrite?: () => void
  emptyDescription?: string
  generateLabel?: string
}) {
  const { locale } = useI18n()
  if (pending) {
    return (
      <div
        data-testid="app-doc-pending"
        className="moji-in-soft mb-8 flex min-h-0 flex-1 flex-col items-center justify-center py-8 px-4 text-center select-none"
      >
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-seal/10 text-seal">
          <BookOpen size={28} className="stroke-[1.75]" />
        </div>
        <div className="flex items-center gap-2 text-[15px] font-semibold text-ink-strong">
          <WaveBars className="text-seal" />
          <span>{appT(locale, 'The AI tutor is writing the lesson material…')}</span>
        </div>
        <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-ink-faint">
          {locale === 'zh'
            ? '正在结合知识图谱与权威资料，为这个节点编写系统的讲解内容。'
            : 'Writing a systematic lesson for this node from the knowledge graph and authoritative sources.'}
        </p>
        <div
          className="mt-7 flex w-full max-w-md flex-col gap-3 rounded-xl border border-dashed border-line-strong/30 bg-paper/40 p-5 text-left"
          aria-hidden="true"
        >
          <div className="h-4 w-1/3 rounded bg-line-strong/20" />
          <div className="h-3 w-5/6 rounded bg-line-strong/10" />
          <div className="h-3 w-4/6 rounded bg-line-strong/10" />
          <div className="mt-2 flex flex-col gap-2 rounded-lg border border-line-strong/20 bg-card/50 p-3.5">
            <div className="h-3.5 w-1/4 rounded bg-seal/20" />
            <div className="h-2.5 w-full rounded bg-line-strong/10" />
            <div className="h-2.5 w-4/5 rounded bg-line-strong/10" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      data-testid="app-doc-empty"
      className="moji-in-soft mb-8 flex min-h-0 flex-1 flex-col items-center justify-center py-8 px-4 text-center select-none"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-seal/10 text-seal">
        <BookOpen size={28} className="stroke-[1.75]" />
      </div>
      <div className="text-[16px] font-semibold text-ink-strong">
        {appT(locale, 'This lesson material is empty')}
      </div>
      <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-ink-faint">
        {emptyDescription ??
          (locale === 'zh'
            ? '这个知识节点还没有讲解内容。可以让 AI 导师根据知识树和权威资料来写，也可以自己手写。'
            : 'This knowledge node has no lesson content yet. Ask the AI tutor to write it from the knowledge tree and authoritative sources.')}
      </p>

      {onGenerate && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGenerate}
            className="flex items-center gap-2 rounded-xl bg-seal px-4 py-2 text-[13px] font-medium text-white shadow-xs transition hover:bg-seal-deep cursor-pointer active:scale-[0.98]"
          >
            <Sparkles size={15} />
            <span>{generateLabel ?? appT(locale, 'Generate teaching document')}</span>
          </button>
          {onManualWrite && (
            <button
              type="button"
              onClick={onManualWrite}
              className="flex items-center gap-2 rounded-xl border border-line-strong/60 bg-paper px-4 py-2 text-[13px] font-medium text-ink shadow-xs transition hover:bg-line/40 hover:border-line-strong cursor-pointer active:scale-[0.98]"
            >
              <PenLine size={15} />
              <span>{locale === 'zh' ? '手动编写教学文档' : 'Write lesson material manually'}</span>
            </button>
          )}
        </div>
      )}

      <div
        className="mt-7 flex w-full max-w-md flex-col gap-3 rounded-xl border border-dashed border-line-strong/30 bg-paper/40 p-5 text-left"
        aria-hidden="true"
      >
        <div className="flex items-center gap-2">
          <div className="h-4 w-1/3 rounded bg-line-strong/25" />
          <div className="h-3.5 w-12 rounded bg-seal/15" />
        </div>
        <div className="h-3 w-5/6 rounded bg-line-strong/15" />
        <div className="h-3 w-4/6 rounded bg-line-strong/10" />
        <div className="mt-2 flex flex-col gap-2 rounded-lg border border-line-strong/20 bg-card/60 p-3.5">
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-1/4 rounded bg-seal/20" />
            <div className="h-2.5 w-10 rounded bg-line-strong/20" />
          </div>
          <div className="h-2.5 w-full rounded bg-line-strong/10" />
          <div className="h-2.5 w-4/5 rounded bg-line-strong/10" />
        </div>
      </div>
    </div>
  )
}

interface AppDocViewProps {
  title: string
  tags?: string[]
  updatedLabel?: string
  kindLabel?: string
  pending?: boolean
  empty?: boolean
  onGenerate?: () => void
  emptyDescription?: string
  memoryOn?: boolean
  onToggleMemory?: () => void
  memoryTip?: ReactNode
  railExtra?: ReactNode
  afterBody?: ReactNode
  children?: ReactNode
  docScale?: number
  className?: string
  panelHeight?: string
  bodyTestId?: string
  extraHeaderSlot?: ReactNode
}

export default function AppDocView({
  title,
  tags = [],
  updatedLabel,
  kindLabel,
  pending = false,
  empty = false,
  onGenerate,
  emptyDescription,
  memoryOn = false,
  onToggleMemory,
  memoryTip,
  railExtra,
  afterBody,
  children,
  docScale = 1,
  className = '',
  panelHeight = 'h-[440px] sm:h-[500px]',
  bodyTestId,
  extraHeaderSlot,
}: AppDocViewProps) {
  const { locale } = useI18n()
  const scaleStyle = { '--doc-scale': String(docScale) } as CSSProperties

  return (
    <div className={`unyra-app print-flat relative flex min-h-0 flex-1 flex-col bg-card ${className}`}>
      {/* 文档标签条：对应桌面端 DocBar 行（当前标签 + 文档类型） */}
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-line bg-paper px-2.5 select-none">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-7 max-w-full items-center gap-1.5 border border-line/80 bg-card px-2.5 text-[11.5px] font-medium text-ink">
            <BookOpen size={12} className="shrink-0 text-seal" />
            <span className="max-w-[180px] truncate sm:max-w-[240px]">{title}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-[10.5px] text-ink-faint">
          {extraHeaderSlot}
          <span className="hidden sm:inline">{kindLabel ?? (locale === 'zh' ? '教学文档' : 'Study doc')}</span>
        </div>
      </div>

      {/* 主体：左侧 SideRail + 右侧（可选控制卡 + DocBody 滚动区） */}
      <div className="relative flex min-h-0 flex-1 bg-card">
        <div data-side-rail="column" className={RAIL_SHELL} style={{ width: SIDE_RAIL_W }}>
          <RailButton title={locale === 'zh' ? '阅读模式（点击切换到编辑）' : 'Reading mode (click to switch to edit)'} active pressed={true}>
            <Eye size={15} className="transition-colors" />
          </RailButton>
          {onToggleMemory && (
            <RailButton
              title={
                locale === 'zh'
                  ? '记忆模式：遮住部分正文自测（悬停滑块调范围、换一批）'
                  : 'Memory mode: mask part of the text for self-testing'
              }
              pressed={memoryOn}
              active={memoryOn}
              className={memoryOn ? '' : 'opacity-60 hover:opacity-100'}
              onClick={onToggleMemory}
              testId="app-memory-rail-btn"
            >
              <Brain size={15} />
            </RailButton>
          )}
          {railExtra}
          <RailButton title={locale === 'zh' ? '相关节点' : 'Related nodes'}>
            <Network size={15} className="transition-colors" />
          </RailButton>
          <RailButton title={locale === 'zh' ? '大纲：悬停展开' : 'Outline'}>
            <ListTree size={15} className="transition-colors" />
          </RailButton>
        </div>

        <div className="relative flex min-w-0 flex-1 flex-col">
          {memoryTip && (
            <div className="shrink-0 border-b border-line/60 bg-paper/45">{memoryTip}</div>
          )}

          <div className={`doc-reader-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden ${panelHeight}`}>
          <div
            className="doc-measure doc-reader relative flex min-h-full flex-col pt-2.5 pb-12 pl-[18px] pr-[18px] sm:pl-[26px] sm:pr-[22px]"
            style={scaleStyle}
          >
            <header
              data-doc-header="1"
              className="doc-header shrink-0 border-b border-line/40 pb-3 pt-0"
            >
              <div className="flex w-full min-w-0 flex-col gap-0.5">
                <h1
                  title={title}
                  className="doc-header-title max-w-full truncate text-center font-semibold text-ink-strong"
                >
                  {title}
                </h1>
                <div className="doc-header-meta flex w-full min-w-0 items-center justify-between gap-3 text-ink-faint">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                    {tags.map((tag, index) => (
                      <span key={tag} className="max-w-[14rem] truncate">
                        {index > 0 && (
                          <span aria-hidden="true" className="mr-2 text-ink-faint/70">
                            ·
                          </span>
                        )}
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <time className="shrink-0 tabular-nums">
                    {updatedLabel ?? (locale === 'zh' ? '更新于 刚刚' : 'Updated just now')}
                  </time>
                </div>
              </div>
            </header>

            {pending || empty ? (
              <EmptyTeachingDoc
                pending={pending}
                onGenerate={onGenerate}
                emptyDescription={emptyDescription}
              />
            ) : (
              <div
                data-openbook-scan=""
                data-testid={bodyTestId}
                className={`note-preview moji-node-note mt-3 ${memoryOn ? 'moji-memory-on' : ''}`}
              >
                {children}
              </div>
            )}

              {!pending && !empty && afterBody}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
