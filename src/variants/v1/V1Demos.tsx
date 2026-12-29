import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { createPortal } from 'react-dom'
import { useI18n } from '../../i18n'
import { useDemoData } from '../../showcase/demoData'
import { useVariantText } from '../../showcase/copy'
import AppDocView, { LearnConceptIndex } from '../../components/app-preview/AppDocView'
import MathFormula from '../../components/app-preview/MathFormula'
import WaveBars from '../../components/app-preview/WaveBars'
import {
  SelectionMenuCard,
  SelectionIcon,
  type SelectionMenuItem,
} from '../../components/app-preview/SelectionMenuCard'
import { HighlightColorMenu } from '../../components/app-preview/HighlightColorPicker'
import {
  SELECTION_ITEMS,
  SELECTION_METRICS,
  appT,
  highlightBackgroundCss,
  selectionArrowFor,
  type HighlightColorKey,
  type SelectionArrow,
} from '../../components/app-preview/appT'

type TermId = 'w1' | 'w2' | 'w3'
type TabKey = 'learn' | 'ask' | 'mask' | 'exam'

/* ============================================================================
 * 1. 点词就学：左侧讲义（原应用 DocView + learn 链接） + 右侧子节点讲解文档
 * ==========================================================================*/
function LimitOrFormulaParagraph({ children, style }: { children: string; style?: CSSProperties }) {
  return <p style={{ margin: '0.2em 0 0.9em', textAlign: 'center', fontSize: '11.5px', color: 'var(--u-ink-faint)', ...style }}>{children}</p>
}

function LearnSpread() {
  const { locale } = useI18n()
  const d = useDemoData()
  const [known, setKnown] = useState<Set<TermId>>(() => new Set())
  const [active, setActive] = useState<TermId | null>(null)
  const [loading, setLoading] = useState<TermId | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleSelect = (id: TermId) => {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    if (known.has(id)) {
      // 已生成：直接切换文档，不播放加载动画
      setLoading(null)
      setActive(id)
      return
    }
    // 未生成：右侧先播放 500ms 原应用 WaveBars 生成过场动画，再显示讲解文档
    setActive(null)
    setLoading(id)
    timerRef.current = window.setTimeout(() => {
      setKnown((prev) => {
        const next = new Set(prev)
        next.add(id)
        return next
      })
      setLoading(null)
      setActive(id)
      timerRef.current = null
    }, 500)
  }

  const doc = active ? d.learn.docs[active] : null
  const loadingDoc = loading ? d.learn.docs[loading] : null

  const conceptEntries = (Object.keys(d.learn.docs) as TermId[]).map((id) => ({
    id,
    term: d.learn.docs[id].term,
    hint: d.learn.docs[id].hint,
  }))

  return (
    <div className="grid grid-cols-1 border-t border-line/60 lg:grid-cols-2 lg:divide-x lg:divide-line/70 unyra-app" data-testid="learn-split-workspace">
      {/* 左栏：当前讲义文档（与 NodeNote / DocBody 同结构） */}
      <AppDocView
        title={d.learn.title}
        tags={d.learn.tags}
        docScale={0.97}
        panelHeight="h-[500px] sm:h-[560px]"
        afterBody={
          <LearnConceptIndex
            entries={conceptEntries}
            knownTerms={known}
            onOpen={(entry) => handleSelect((entry.id ?? 'w1') as TermId)}
          />
        }
      >
        {d.learn.paragraphs.map((parts, pi) => (
          <p key={pi}>
            {parts.map((part, i) => {
              if (!part.term) return <span key={i}>{part.text}</span>
              const isKnown = known.has(part.term)
              return (
                <a
                  key={i}
                  href="unyra:learn"
                  className={isKnown ? 'moji-learn-known' : 'moji-learn-new'}
                  data-learn-state={isKnown ? 'created' : 'new'}
                  data-learn-term={part.term}
                  onClick={(e) => {
                    e.preventDefault()
                    handleSelect(part.term as TermId)
                  }}
                >
                  {part.text}
                </a>
              )
            })}
          </p>
        ))}
        <MathFormula kind="chain" />
        <LimitOrFormulaParagraph>{d.learn.formulaNote}</LimitOrFormulaParagraph>
      </AppDocView>

      {/* 右栏：子节点讲解文档阅读器（原应用同一套 AppDocView 组件） */}
      <div
        data-testid="v1-learn-doc-panel"
        data-state={loading ? 'loading' : active ? 'ready' : 'empty'}
        data-active-term={active ?? ''}
        className="flex min-w-0 flex-1 flex-col"
      >
        {loadingDoc && (
          <AppDocView
            title={loadingDoc.term}
            tags={[locale === 'zh' ? '正在生成讲解' : 'Generating lesson']}
            pending
            kindLabel={locale === 'zh' ? '生成中' : 'Writing'}
            docScale={0.97}
            panelHeight="h-[500px] sm:h-[560px]"
          />
        )}
        {!loadingDoc && doc && (
          <AppDocView
            key={doc.termId}
            title={doc.term}
            tags={doc.tags}
            docScale={0.97}
            panelHeight="h-[500px] sm:h-[560px]"
            updatedLabel={locale === 'zh' ? '刚刚生成' : 'Created just now'}
            kindLabel={locale === 'zh' ? '已生成的讲解' : 'Generated lesson'}
          >
            <p>{doc.lead}</p>
            <h2>{doc.sections[0].heading}</h2>
            <p>{doc.sections[0].body}</p>
            <MathFormula kind={doc.formulaType} />
            <LimitOrFormulaParagraph>{doc.formulaCaption}</LimitOrFormulaParagraph>
            <blockquote>
              <p>{doc.tip}</p>
            </blockquote>
            <h2>{doc.exampleHeading}</h2>
            <p>{doc.exampleBody}</p>
            <p style={{ marginTop: '1.8em', fontSize: '11px', color: 'var(--u-ink-faint)' }}>
              {locale === 'zh' ? '节点路径：知识图谱 / 高等数学 / ' : 'Node path: Knowledge graph / Calculus / '}
              <span style={{ color: 'var(--u-seal-deep)', fontWeight: 600 }}>{doc.term}</span>
            </p>
          </AppDocView>
        )}
        {!loadingDoc && !doc && (
          <AppDocView
            title={locale === 'zh' ? '讲解文档（待生成）' : 'Lesson document (not generated yet)'}
            tags={locale === 'zh' ? ['待生成'] : ['To create']}
            empty
            onGenerate={() => handleSelect('w1')}
            emptyDescription={d.learn.leftHint}
            docScale={0.97}
            panelHeight="h-[500px] sm:h-[560px]"
            kindLabel={locale === 'zh' ? '子节点预览' : 'Child node preview'}
          />
        )}
      </div>
    </div>
  )
}

/* ============================================================================
 * 2. 选中就问：仅指定 span 可选中（user-select），弹出 100% 原 SelectionMenuCard
 * ==========================================================================*/
interface MarkItem {
  spanId: string
  text: string
  kind: 'understand' | 'note' | 'mark'
  highlight?: HighlightColorKey
  noteText?: string
}

interface ActiveMenu {
  spanId: string
  text: string
  anchor: { top: number; bottom: number; left: number; width: number }
  targetX: number
}

function AskSpread() {
  const { locale } = useI18n()
  const d = useDemoData()
  const surfaceRef = useRef<HTMLDivElement>(null)
  const menuWrapRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const aiTimerRef = useRef<number | null>(null)

  const [marks, setMarks] = useState<MarkItem[]>([])
  const [menu, setMenu] = useState<ActiveMenu | null>(null)
  const [mode, setMode] = useState<'items' | 'editor' | 'result'>('items')
  const [noteDraft, setNoteDraft] = useState('')
  const [aiText, setAiText] = useState<string | null>(null)
  const [pos, setPos] = useState<{ left: number; top: number; arrow: SelectionArrow } | null>(null)

  useEffect(() => {
    return () => {
      if (aiTimerRef.current != null) window.clearTimeout(aiTimerRef.current)
    }
  }, [])

  const closeMenu = () => {
    if (aiTimerRef.current != null) {
      window.clearTimeout(aiTimerRef.current)
      aiTimerRef.current = null
    }
    setMenu(null)
    setMode('items')
    setAiText(null)
    window.getSelection()?.removeAllRanges()
  }

  // 打开菜单的定位（复刻 SelectionMenuPopup：优先选区下方 8px，不够则翻上方，左右夹在视口内，箭头对准 targetX）
  useLayoutEffect(() => {
    if (!menu) {
      setPos(null)
      return
    }
    const el = menuWrapRef.current
    if (!el) return
    const w = el.firstElementChild?.clientWidth ?? el.offsetWidth ?? SELECTION_METRICS.minWidth
    const h = el.firstElementChild?.clientHeight ?? el.offsetHeight ?? 110
    const m = SELECTION_METRICS.viewportMargin
    const gap = SELECTION_METRICS.gapToSelection

    const belowTop = menu.anchor.bottom + gap
    const fitsBelow = belowTop + h <= window.innerHeight - m
    const aboveTop = menu.anchor.top - h - gap
    const useAbove = !fitsBelow && aboveTop >= m

    const top = useAbove ? aboveTop : Math.min(belowTop, Math.max(m, window.innerHeight - h - m))
    const left = Math.max(
      m,
      Math.min(menu.targetX - w / 2, window.innerWidth - w - m),
    )
    const side: 'top' | 'bottom' = useAbove ? 'bottom' : 'top'
    const arrow = selectionArrowFor(side, menu.targetX, left, w)
    setPos((prev) => (prev && Math.abs(prev.left - left) < 0.5 && Math.abs(prev.top - top) < 0.5 && prev.arrow.side === arrow.side && Math.abs(prev.arrow.x - arrow.x) < 0.5 ? prev : { left, top, arrow }))
  }, [menu, mode, aiText])

  const openForSpan = (span: HTMLElement, selectedText: string, targetX: number) => {
    const range = document.createRange()
    range.selectNodeContents(span)
    const rects = span.getClientRects()
    const rect = rects.length > 0 ? rects[0] : range.getBoundingClientRect()
    const id = span.getAttribute('data-selectable-span') || ''
    setMenu({
      spanId: id,
      text: selectedText,
      anchor: { top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width },
      targetX,
    })
    setMode('items')
    setAiText(null)
  }

  // 鼠标抬起读取选区（与桌面端 useSurfaceSelection 的 onUp 逻辑一致）
  useEffect(() => {
    const onUp = (e: MouseEvent) => {
      const target = e.target as Node | null
      if (!target || !surfaceRef.current?.contains(target)) return
      if (menuWrapRef.current && menuWrapRef.current.contains(target)) return

      window.setTimeout(() => {
        const root = surfaceRef.current
        if (!root) return
        const sel = window.getSelection()
        const targetEl = target.nodeType === Node.TEXT_NODE ? (target as Text).parentElement : (target as HTMLElement)
        const spanUnderPointer = targetEl?.closest('[data-selectable-span]') as HTMLElement | null

        if (sel && !sel.isCollapsed && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0)
          const startSpan = (range.startContainer.nodeType === Node.TEXT_NODE ? range.startContainer.parentElement : range.startContainer as Element)?.closest('[data-selectable-span]')
          const endSpan = (range.endContainer.nodeType === Node.TEXT_NODE ? range.endContainer.parentElement : range.endContainer as Element)?.closest('[data-selectable-span]')

          // 只允许在同一个指定可选片段内选中；跨到其他文字一律取消选区、不弹菜单
          if (!startSpan || startSpan !== endSpan || !root.contains(startSpan)) {
            sel.removeAllRanges()
            return
          }
          const text = range.toString().trim()
          if (!text) return
          const rect = range.getBoundingClientRect()
          const id = (startSpan as HTMLElement).getAttribute('data-selectable-span') || ''
          setMenu({
            spanId: id,
            text,
            anchor: { top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width },
            targetX: e.clientX || rect.left + rect.width / 2,
          })
          setMode('items')
          setAiText(null)
          return
        }

        // 未拖动划选：如果点在指定可选片段上，自动选中整段并弹出原应用菜单
        if (spanUnderPointer && root.contains(spanUnderPointer)) {
          const fullText = (spanUnderPointer.textContent || '').trim()
          if (sel) {
            const r = document.createRange()
            r.selectNodeContents(spanUnderPointer)
            sel.removeAllRanges()
            sel.addRange(r)
          }
          openForSpan(spanUnderPointer, fullText, e.clientX || spanUnderPointer.getBoundingClientRect().left + 30)
          return
        }

        // 点在普通（不可选）正文上：关闭已打开的菜单，不弹新菜单
        closeMenu()
      }, 0)
    }

    const onDown = (e: MouseEvent) => {
      if (!menu) return
      const target = e.target as Node
      if (menuWrapRef.current?.contains(target)) return
      if (target instanceof Element && target.closest('[data-selectable-span]')) return
      closeMenu()
    }

    const onKey = (e: KeyboardEvent) => {
      if (!menu) return
      if (mode === 'items' && (e.key === '1' || e.key === '2' || e.key === '3')) {
        e.preventDefault()
        if (e.key === '1') runUnderstand()
        else if (e.key === '2') runNoteEditor()
        else runMarkToggle()
        return
      }
      if (e.key === 'Escape' && document.activeElement !== textareaRef.current) {
        e.preventDefault()
        closeMenu()
      }
    }

    const onScroll = (e: Event) => {
      if (!menu) return
      if (menuWrapRef.current && e.target instanceof Node && menuWrapRef.current.contains(e.target)) return
      closeMenu()
    }

    document.addEventListener('mouseup', onUp)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('mouseup', onUp)
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
    }
  })

  const upsertMark = (mark: MarkItem) => {
    setMarks((prev) => [...prev.filter((m) => m.spanId !== mark.spanId), mark])
  }

  const markForSpan = (spanId: string) => marks.find((m) => m.spanId === spanId)

  const runUnderstand = () => {
    if (!menu) return
    const currentMenu = menu
    const item = d.ask.selectables.find((s) => s.id === currentMenu.spanId)
    upsertMark({ spanId: currentMenu.spanId, text: currentMenu.text, kind: 'understand' })
    setMode('result')
    setAiText(null)
    aiTimerRef.current = window.setTimeout(() => {
      setAiText(item?.explain ?? currentMenu.text)
      aiTimerRef.current = null
    }, 320)
  }

  const runNoteEditor = () => {
    if (!menu) return
    setNoteDraft(markForSpan(menu.spanId)?.noteText ?? '')
    setMode('editor')
  }

  const runMarkToggle = () => {
    if (!menu) return
    const existing = markForSpan(menu.spanId)
    if (existing && existing.kind === 'mark') {
      setMarks((prev) => prev.filter((m) => m.spanId !== menu.spanId))
    } else {
      upsertMark({ spanId: menu.spanId, text: menu.text, kind: 'mark', highlight: 'theme' })
    }
    closeMenu()
  }

  const runPickHighlight = (color: HighlightColorKey) => {
    if (!menu) return
    upsertMark({ spanId: menu.spanId, text: menu.text, kind: 'mark', highlight: color })
    closeMenu()
  }

  const saveNote = () => {
    if (!menu || !noteDraft.trim()) return
    upsertMark({ spanId: menu.spanId, text: menu.text, kind: 'note', noteText: noteDraft.trim() })
    closeMenu()
  }

  const hasMarkOn = (spanId: string) => {
    const m = markForSpan(spanId)
    return Boolean(m && m.kind === 'mark')
  }

  // 构建菜单项：图标 SVG、快捷键、label 与桌面端 shared/selectionMenuDefs.ts 完全一致
  const menuItems: SelectionMenuItem[] | undefined =
    menu && mode === 'items'
      ? [
          {
            key: SELECTION_ITEMS[0].key,
            label: appT(locale, SELECTION_ITEMS[0].label),
            title: appT(locale, SELECTION_ITEMS[0].label),
            hotkey: SELECTION_ITEMS[0].hotkey,
            icon: <SelectionIcon paths={SELECTION_ITEMS[0].paths} size={13} />,
            onClick: runUnderstand,
          },
          {
            key: SELECTION_ITEMS[1].key,
            label: appT(locale, SELECTION_ITEMS[1].label),
            title: appT(locale, SELECTION_ITEMS[1].label),
            hotkey: SELECTION_ITEMS[1].hotkey,
            icon: <SelectionIcon paths={SELECTION_ITEMS[1].paths} size={13} />,
            onClick: runNoteEditor,
          },
          {
            key: SELECTION_ITEMS[2].key,
            label: appT(locale, hasMarkOn(menu.spanId) ? SELECTION_ITEMS[2].labelMarked : SELECTION_ITEMS[2].label),
            title: appT(locale, hasMarkOn(menu.spanId) ? SELECTION_ITEMS[2].labelMarked : SELECTION_ITEMS[2].label),
            hotkey: SELECTION_ITEMS[2].hotkey,
            icon: <SelectionIcon paths={SELECTION_ITEMS[2].paths} size={13} />,
            onClick: runMarkToggle,
            submenu: <HighlightColorMenu onPick={runPickHighlight} />,
          },
        ]
      : undefined

  // 渲染一个指定可选片段（包含选中子串或整段的标记染色）
  const renderSelectable = (id: string) => {
    const item = d.ask.selectables.find((s) => s.id === id)
    if (!item) return null
    const mark = markForSpan(id)
    const innerMark = (text: string, key: string) => {
      if (!mark) return <span key={key}>{text}</span>
      const cls =
        mark.kind === 'understand'
          ? 'moji-anno moji-anno-understand'
          : mark.kind === 'note'
            ? 'moji-anno moji-anno-note'
            : mark.highlight && mark.highlight !== 'theme'
              ? 'moji-anno'
              : 'moji-anno moji-anno-mark'
      const style: CSSProperties | undefined =
        mark.kind === 'mark' && mark.highlight && mark.highlight !== 'theme'
          ? { backgroundColor: highlightBackgroundCss(mark.highlight) }
          : undefined
      return (
        <span
          key={key}
          className={cls}
          style={style}
          data-anno-kind={mark.kind}
          data-anno-span={id}
          title={mark.noteText || undefined}
        >
          {text}
        </span>
      )
    }

    let content: React.ReactNode = item.text
    if (mark) {
      const idx = item.text.indexOf(mark.text)
      if (idx >= 0) {
        content = (
          <>
            {item.text.slice(0, idx)}
            {innerMark(mark.text, 'm')}
            {item.text.slice(idx + mark.text.length)}
          </>
        )
      } else {
        content = innerMark(item.text, 'full')
      }
    }

    return (
      <span
        data-selectable-span={id}
        style={mark ? { background: 'transparent', padding: 0 } : undefined}
        data-marked={mark ? 'true' : 'false'}
      >
        {content}
      </span>
    )
  }

  const sel = (id: string) => renderSelectable(id)

  return (
    <div className="unyra-app">
      <div ref={surfaceRef} className="ask-select-surface relative" data-testid="v1-ask-surface">
        <AppDocView
          title={d.ask.title}
          tags={d.ask.tags}
          docScale={1.05}
          panelHeight="h-[340px] sm:h-[370px]"
          afterBody={
            marks.length > 0 ? (
              <div
                className="mt-6 border-t border-line/60 pt-3"
                style={{ fontSize: '12px', color: 'var(--u-ink-soft)' }}
                data-testid="ask-marks-summary"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium" style={{ color: 'var(--u-ink-strong)' }}>
                    {locale === 'zh' ? '已添加的标记与注解' : 'Marks & notes on this page'}（{marks.length}）
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMarks([])
                      closeMenu()
                    }}
                    className="cursor-pointer text-ink-faint transition hover:text-seal"
                    style={{ fontSize: '11px' }}
                  >
                    {d.ask.clearAll}
                  </button>
                </div>
                <ul className="space-y-1.5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  {marks.map((m) => (
                    <li key={m.spanId} className="flex items-start gap-2" style={{ lineHeight: 1.6 }}>
                      <span
                        className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full"
                        style={{
                          background:
                            m.kind === 'understand'
                              ? 'var(--annot-understand)'
                              : m.kind === 'note'
                                ? 'var(--annot-note)'
                                : m.highlight && m.highlight !== 'theme'
                                  ? (highlightBackgroundCss(m.highlight) ?? 'var(--annot-mark)')
                                  : 'var(--annot-mark)',
                        }}
                      />
                      <span className="min-w-0">
                        <strong style={{ fontSize: '12px' }}>{m.text}</strong>
                        {m.noteText && <span className="mx-1.5">· {m.noteText}</span>}
                        {m.kind === 'understand' && (
                          <span className="ml-1.5 text-ink-faint" style={{ fontSize: '11px' }}>
                            {locale === 'zh' ? '（已生成 AI 注解）' : '(AI annotation added)'}
                          </span>
                        )}
                        {m.kind === 'mark' && (
                          <span className="ml-1.5 text-ink-faint" style={{ fontSize: '11px' }}>
                            {locale === 'zh' ? '（已高亮标记）' : '(highlighted)'}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : undefined
          }
        >
          <p>
            {d.ask.introBefore}
            <em>{d.ask.introFormula}</em>
            {d.ask.introMid}
            {sel('sel1')}
            {d.ask.mid1}
            {sel('sel2')}
            {d.ask.mid2}
            {sel('sel3')}
            {d.ask.outro}
          </p>
          <blockquote>
            <p>
              {locale === 'zh'
                ? '本节核心结论：复合函数求导 = 外层的导数 × 内层的导数。两层缺一不可，少乘任何一项都会漏掉一层变化率。'
                : 'Key takeaway: derivative of a composite function = outer derivative × inner derivative. Missing either factor drops a layer of change.'}
            </p>
          </blockquote>
        </AppDocView>
      </div>

      {menu &&
        createPortal(
          <div
            ref={menuWrapRef}
            className="unyra-app unyra-portal-host fixed z-30"
            style={{
              left: pos ? pos.left : menu.targetX - 150,
              top: pos ? pos.top : menu.anchor.bottom + SELECTION_METRICS.gapToSelection,
              visibility: pos ? 'visible' : 'hidden',
            }}
            data-testid="v1-ask-popup"
          >
            <SelectionMenuCard
              text={menu.text}
              onClose={closeMenu}
              arrow={pos?.arrow ?? null}
              className="max-w-[calc(100vw-24px)] moji-in-soft"
              items={menuItems}
              editor={
                mode === 'editor'
                  ? {
                      value: noteDraft,
                      placeholder: d.ask.notePlaceholder,
                      onChange: setNoteDraft,
                      onEnter: saveNote,
                      onEscape: () => setMode('items'),
                      onSubmit: saveNote,
                      onCancel: () => setMode('items'),
                      submitLabel: appT(locale, 'Save'),
                      submitDisabled: !noteDraft.trim(),
                      textareaRef,
                    }
                  : undefined
              }
              result={
                mode === 'result'
                  ? {
                      body:
                        aiText === null ? (
                          <div className="flex items-center gap-2.5 py-2 text-ink-soft" data-testid="ask-ai-loading">
                            <WaveBars className="text-seal" />
                            <span>{d.ask.loadingExplain}</span>
                          </div>
                        ) : (
                          <div data-testid="ask-ai-answer">{aiText}</div>
                        ),
                      onBack: () => setMode('items'),
                      onDone: closeMenu,
                    }
                  : undefined
              }
            />
          </div>,
          document.body,
        )}
    </div>
  )
}

/* ============================================================================
 * 3. 遮词自测：原应用记忆模式（moji-memory-on + moji-mem-word + MemoryModeTip 控制卡）
 * ==========================================================================*/
function memoryShuffle(n: number, seed: number): number[] {
  let a = seed >>> 0
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const idx = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  return idx
}

function MaskSpread() {
  const { locale } = useI18n()
  const d = useDemoData()
  const [percent, setPercent] = useState(60)
  const [seed, setSeed] = useState(42133729)
  const [memOn, setMemOn] = useState(true)
  const [pinned, setPinned] = useState<Set<number>>(() => new Set())

  const keyTokenIndices = d.mask.tokens.map((t, i) => ('key' in t && t.key ? i : -1)).filter((i) => i >= 0)
  const order = memoryShuffle(keyTokenIndices.length, seed)
  const maskCount = Math.round((keyTokenIndices.length * percent) / 100)
  const maskedTokenIndices = new Set(order.slice(0, maskCount).map((rank) => keyTokenIndices[rank]))

  const togglePin = (idx: number) => {
    setPinned((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  // MemoryModeTip.tsx 的原样式元素（圆角 0 细边卡、朱砂滑块 accent-seal、hex 换一批按钮）紧凑横排，避免遮挡正文
  const memoryTipCard = (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 text-ink"
      role="region"
      aria-label={appT(locale, 'Memory mode')}
      data-testid="v1-memory-card"
    >
      <div className="flex shrink-0 items-center gap-2">
        <span className="text-[11.5px] font-medium text-ink-soft">{appT(locale, 'Memory mode')}</span>
        <span className="text-[12px] font-semibold tabular-nums text-seal" data-testid="v1-memory-percent">
          {percent}%
        </span>
      </div>
      <div className="flex min-w-[160px] flex-1 items-center gap-2">
        <span className="shrink-0 text-[10.5px] text-ink-faint">{locale === 'zh' ? '不覆盖' : 'No masking'}</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={percent}
          aria-label={locale === 'zh' ? '覆盖范围' : 'Coverage'}
          className="w-full cursor-pointer accent-seal"
          onChange={(e) => setPercent(Number(e.target.value))}
        />
        <span className="shrink-0 text-[10.5px] text-ink-faint">{locale === 'zh' ? '全覆盖' : 'Full masking'}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-[11px] text-ink-faint">
        <span className="hidden md:inline">{locale === 'zh' ? '鼠标停在遮罩上看原文' : 'Hover a mask to peek'}</span>
        <button
          type="button"
          title={appT(locale, 'Reshuffle')}
          onClick={() => {
            setSeed((Math.random() * 0xffffffff) >>> 0)
            setPinned(new Set())
          }}
          className="shrink-0 cursor-pointer rounded-none border border-line-strong/60 bg-card px-1.5 py-0.5 font-mono text-[10.5px] text-ink-soft transition hover:border-seal/50 hover:text-seal"
        >
          ↻ {seed.toString(16).padStart(8, '0').slice(0, 8)}
        </button>
      </div>
    </div>
  )

  return (
    <div className="unyra-app">
      <AppDocView
        title={d.mask.title}
        tags={d.mask.tags}
        memoryOn={memOn}
        onToggleMemory={() => setMemOn((v) => !v)}
        memoryTip={memoryTipCard}
        kindLabel={locale === 'zh' ? (memOn ? '记忆模式 · 开启' : '记忆模式 · 关闭') : (memOn ? 'Memory mode on' : 'Memory mode off')}
        docScale={1.05}
        panelHeight="h-[320px] sm:h-[360px]"
        bodyTestId="v1-mask-passage"
      >
        <p>
          {d.mask.tokens.map((tok, i) => {
            const masked = memOn && maskedTokenIndices.has(i)
            if (!masked) return <span key={i}>{tok.text}</span>
            return (
              <span
                key={i}
                className="moji-mem-word"
                data-peek={pinned.has(i) ? 'true' : 'false'}
                onClick={() => togglePin(i)}
                title={locale === 'zh' ? '点击固定显示 / 隐藏' : 'Click to pin or unpin'}
              >
                {tok.text}
              </span>
            )
          })}
        </p>
        <p style={{ marginTop: '1.2em', fontSize: '12px', color: 'var(--u-ink-faint)' }}>
          {memOn ? d.mask.memOnHint : d.mask.memOffHint}
        </p>
      </AppDocView>
    </div>
  )
}

/* ============================================================================
 * 4. 翻书考自己：原应用文档组件 + 开卷原文 .openbook-highlight-text 点选作答
 * ==========================================================================*/
function ExamSpread() {
  const { locale } = useI18n()
  const d = useDemoData()
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [pickedText, setPickedText] = useState<string | null>(null)
  const [pickedId, setPickedId] = useState<string | null>(null)

  const pick = (id?: string, text?: string) => {
    if (!id) return
    if (id === 'answer') {
      setState('correct')
      setPickedText(text ?? null)
      setPickedId(id)
    } else {
      setState('wrong')
      setPickedText(text ?? null)
      setPickedId(id)
    }
  }

  const reset = () => {
    setState('idle')
    setPickedText(null)
    setPickedId(null)
  }

  const blankAnswer = state === 'correct' ? d.quiz.segments.find((s) => s.id === 'answer')?.text : null

  return (
    <div className="unyra-app">
      <AppDocView
        title={d.quiz.title}
        tags={d.quiz.tags}
        kindLabel={d.quiz.kindLabel}
        docScale={1.02}
        panelHeight="h-[390px] sm:h-[420px]"
      >
        <p>
          {d.quiz.questionBefore}
          <span
            data-testid="v1-exam-blank"
            style={{
              display: 'inline-block',
              minWidth: '6em',
              padding: '0 0.4em',
              margin: '0 0.2em',
              textAlign: 'center',
              fontWeight: 600,
              color: state === 'correct' ? 'var(--u-ok-text)' : 'var(--u-seal-deep)',
              borderBottom: `2px solid ${state === 'correct' ? 'var(--u-ok-text)' : 'var(--u-seal)'}`,
              background: state === 'correct' ? 'color-mix(in srgb, var(--annot-understand) 12%, transparent)' : 'transparent',
              borderRadius: '2px',
            }}
          >
            {blankAnswer ?? '________'}
          </span>
          {d.quiz.questionAfter}
        </p>

        {state !== 'idle' && (
          <div
            data-testid="v1-exam-feedback"
            data-state={state}
            className="moji-in-soft my-3 flex flex-wrap items-center justify-between gap-2 border px-3 py-2 text-[12.5px]"
            style={{
              borderColor: state === 'correct' ? 'color-mix(in srgb, var(--u-ok-text) 35%, transparent)' : 'color-mix(in srgb, var(--u-seal) 35%, transparent)',
              background: state === 'correct' ? 'color-mix(in srgb, var(--annot-understand) 10%, transparent)' : 'color-mix(in srgb, var(--u-seal) 7%, transparent)',
              color: state === 'correct' ? 'var(--u-ok-text)' : 'var(--u-seal-deep)',
            }}
          >
            <span>{state === 'correct' ? d.quiz.correct : d.quiz.wrong}</span>
            <button
              type="button"
              onClick={reset}
              className="cursor-pointer underline underline-offset-2 text-[12px]"
              style={{ color: 'inherit' }}
            >
              {d.quiz.retry}
            </button>
          </div>
        )}

        <h3>{d.quiz.sourceTitle}</h3>
        <blockquote>
          <p>
            {d.quiz.segments.map((seg, i) => {
              if (!seg.id) return <span key={i}>{seg.text}</span>
              const isAnswerAndRight = state === 'correct' && seg.id === 'answer'
              return (
                <span
                  key={i}
                  role="button"
                  tabIndex={0}
                  data-quiz-seg={seg.id}
                  data-picked={pickedId === seg.id ? 'true' : undefined}
                  className={`openbook-highlight-text ${isAnswerAndRight ? 'moji-anno moji-anno-understand is-correct-picked' : ''}`}
                  onClick={() => pick(seg.id, seg.text)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      pick(seg.id, seg.text)
                    }
                  }}
                >
                  {seg.text}
                </span>
              )
            })}
          </p>
        </blockquote>
        {pickedText && state === 'wrong' && (
          <p style={{ fontSize: '11.5px', color: 'var(--u-ink-faint)' }}>
            {locale === 'zh' ? '你刚才点选了：' : 'You selected: '}「{pickedText}」
          </p>
        )}
      </AppDocView>
    </div>
  )
}

/* ============================================================================
 * 外层：4 个演示 tab（经纬编辑体导航 + 原应用组件舞台）
 * ==========================================================================*/
export function V1Demos() {
  const { locale } = useI18n()
  const copy = useVariantText(1)
  const [tab, setTab] = useState<TabKey>('learn')
  const tabs: { key: TabKey; label: string; num: string }[] = [
    { key: 'learn', label: copy.play.tabs.learn, num: '01' },
    { key: 'ask', label: copy.play.tabs.ask, num: '02' },
    { key: 'mask', label: copy.play.tabs.mask, num: '03' },
    { key: 'exam', label: copy.play.tabs.exam, num: '04' },
  ]

  const hints: Record<TabKey, string> = {
    learn: copy.play.hintLearn,
    ask: copy.play.hintAsk,
    mask: locale === 'zh' ? '拖动滑块调遮挡比例、点「↻」换一批，鼠标停在纸色块上看原文：' : 'Adjust the slider, reshuffle with ↻, and hover a paper mask to peek:',
    exam: locale === 'zh' ? '在下方朱红发光的原文句子里点选正确答案（开卷找答案，不用背）：' : 'Click the answer in the glowing crimson passage below — open book:',
  }

  return (
    <div>
      <div className="grid grid-cols-2 border-b sm:grid-cols-4" style={{ borderColor: 'var(--v-rule)' }} role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            data-active={tab === t.key}
            className="v1-tab px-3 py-3.5 text-left text-sm font-medium sm:px-5 sm:py-4"
            onClick={() => setTab(t.key)}
          >
            <span className="v1-num mr-2">{t.num}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* 演示引导条（保持经纬编辑体小字风格，下面舞台则是桌面端原组件） */}
      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1"
        data-testid="v1-demo-hint"
      >
        <p className="text-xs leading-relaxed sm:text-[13px]" style={{ color: 'var(--v-muted)' }}>
          {hints[tab]}
        </p>
        <span
          className="shrink-0 border px-2 py-0.5 text-[11px] font-medium"
          style={{ borderColor: 'var(--v-rule)', color: 'var(--v-accent)', letterSpacing: '0.04em' }}
        >
          {locale === 'zh' ? '桌面端同款组件 · 高等数学示例' : 'Real desktop components · Calculus'}
        </span>
      </div>

      <div
        className="mt-3 overflow-hidden border"
        style={{ borderColor: 'var(--v-rule)' }}
        role="tabpanel"
        data-testid="v1-demo-stage"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${tab}-${locale}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {tab === 'learn' && <LearnSpread />}
            {tab === 'ask' && <AskSpread />}
            {tab === 'mask' && <MaskSpread />}
            {tab === 'exam' && <ExamSpread />}
          </motion.div>
        </AnimatePresence>
      </div>
      {tab === 'learn' && (
        <p className="mt-3 text-xs" style={{ color: 'var(--v-faint)' }}>
          {locale === 'zh'
            ? '小提示：带红色虚线与 ＋ 的名词还没生成讲解，点一下试试；生成后变成带 ✓ 的点线样式，再点就会立刻切换。'
            : 'Tip: dashed red ＋ terms have no lesson yet. Once generated they turn into dotted ✓ links that open instantly.'}
        </p>
      )}
    </div>
  )
}
