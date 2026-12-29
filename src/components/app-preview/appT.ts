/**
 * 从桌面端仓库 E:\unyra 原样移植的共享定义（不做任何视觉改动）：
 * - shared/selectionMenuDefs.ts（菜单项顺序、快捷键、图标 SVG paths、几何尺寸、箭头定位）
 * - shared/annotationHighlights.ts（14 色标记色板、背景色与色块色计算）
 * - src/i18n/zh 中对应 key 的官方中文译文（英文直接使用原 key，与原应用 en 档零查表一致）
 */
import type { Locale } from '../../i18n'

export const SELECTION_ITEMS = [
  {
    key: 'understand',
    hotkey: 1,
    label: 'Explain',
    paths:
      '<path d="M9 13.2a3.3 3.3 0 1 0-1.9-6.1 3.3 3.3 0 0 0 1.9 6.1Z"/><path d="M7.7 15.2h2.6"/><path d="M9 1.6v1.4M3.4 3.4l1 1M14.6 3.4l-1 1M2 9h1.3M14.7 9H16"/>',
  },
  {
    key: 'note',
    hotkey: 2,
    label: 'Annotate',
    paths: '<path d="M12.3 2.9l2.2 2.2L6 13.6l-3 .8.8-3z"/><path d="M10.9 4.3l2.2 2.2"/>',
  },
  {
    key: 'mark',
    hotkey: 3,
    label: 'Highlight',
    labelMarked: 'Remove highlight',
    paths: '<path d="M4.2 11.6l2-4.4 4.6-4.6 3 3-4.6 4.6z"/><path d="M3 15.4h7.4"/>',
  },
] as const

export type SelectionItemKey = (typeof SELECTION_ITEMS)[number]['key']

export const SELECTION_METRICS = {
  minWidth: 300,
  radius: 8,
  pad: 4,
  itemHeight: 32,
  itemFont: 11.5,
  previewFont: 10.5,
  bodyFont: 12,
  editorPaddingY: 6,
  editorPaddingX: 8,
  editorActionHeight: 28,
  gapToSelection: 8,
  viewportMargin: 8,
  arrowWidth: 14,
  arrowHeight: 7,
  arrowInset: 16,
} as const

export interface SelectionArrow {
  side: 'top' | 'bottom'
  x: number
}

export function selectionArrowFor(
  side: 'top' | 'bottom',
  targetX: number,
  menuLeft: number,
  menuWidth: number,
): SelectionArrow {
  const min = SELECTION_METRICS.arrowInset
  const max = Math.max(min, menuWidth - SELECTION_METRICS.arrowInset)
  return { side, x: Math.min(Math.max(min, targetX - menuLeft), max) }
}

export type HighlightColorKey =
  | 'theme'
  | 'amber'
  | 'rose'
  | 'sky'
  | 'mint'
  | 'violet'
  | 'orange'
  | 'coral'
  | 'lime'
  | 'teal'
  | 'cobalt'
  | 'indigo'
  | 'fuchsia'
  | 'slate'

export interface HighlightColorDef {
  key: HighlightColorKey
  label: string
  rgb?: readonly [number, number, number]
  alpha?: number
}

export const HIGHLIGHT_COLORS: readonly HighlightColorDef[] = [
  { key: 'theme', label: 'Follow app theme' },
  { key: 'amber', label: 'Warm amber', rgb: [246, 201, 69], alpha: 0.38 },
  { key: 'rose', label: 'Rose', rgb: [244, 114, 182], alpha: 0.28 },
  { key: 'sky', label: 'Sky', rgb: [96, 165, 250], alpha: 0.28 },
  { key: 'mint', label: 'Mint', rgb: [74, 222, 128], alpha: 0.28 },
  { key: 'violet', label: 'Light violet', rgb: [167, 139, 250], alpha: 0.28 },
  { key: 'orange', label: 'Apricot', rgb: [251, 146, 60], alpha: 0.3 },
  { key: 'coral', label: 'Coral', rgb: [248, 113, 113], alpha: 0.28 },
  { key: 'lime', label: 'Lime', rgb: [163, 230, 53], alpha: 0.28 },
  { key: 'teal', label: 'Teal', rgb: [45, 212, 191], alpha: 0.24 },
  { key: 'cobalt', label: 'Cobalt', rgb: [59, 130, 246], alpha: 0.24 },
  { key: 'indigo', label: 'Indigo violet', rgb: [129, 140, 248], alpha: 0.24 },
  { key: 'fuchsia', label: 'Fuchsia', rgb: [217, 70, 239], alpha: 0.2 },
  { key: 'slate', label: 'Slate', rgb: [120, 113, 108], alpha: 0.28 },
]

export function highlightBackgroundCss(value: unknown): string | undefined {
  const def = HIGHLIGHT_COLORS.find((c) => c.key === value)
  if (!def || !def.rgb) return undefined
  return `rgba(${def.rgb[0]}, ${def.rgb[1]}, ${def.rgb[2]}, ${def.alpha ?? 0.28})`
}

export function highlightSwatchColor(key: HighlightColorKey): string | undefined {
  const def = HIGHLIGHT_COLORS.find((c) => c.key === key)
  if (!def || !def.rgb) return undefined
  return `rgba(${def.rgb[0]}, ${def.rgb[1]}, ${def.rgb[2]}, 0.82)`
}

/** 与原应用 src/i18n/zh 逐字一致的中文映射（en 档直接回退英文 key，与桌面端行为一致） */
const ZH: Record<string, string> = {
  Explain: '了解',
  Annotate: '注解',
  Highlight: '标记',
  'Remove highlight': '取消标记',
  'Highlight color': '标记颜色',
  Close: '关闭',
  Back: '返回',
  'Got it': '知道了',
  Save: '保存',
  'Follow app theme': '跟随主题',
  'Warm amber': '暖黄',
  Rose: '樱粉',
  Sky: '天蓝',
  Mint: '薄荷',
  'Light violet': '淡紫',
  Apricot: '杏橙',
  Coral: '珊瑚',
  Lime: '青柠',
  Teal: '青碧',
  Cobalt: '钴蓝',
  'Indigo violet': '靛紫',
  Fuchsia: '玫紫',
  Slate: '墨灰',
  'The AI tutor is writing the lesson material…': '超级导师正在编写教学文档…',
  'This lesson material is empty': '这份教学文档还是空的',
  'Generate teaching document': '生成教学文档',
  'Concept index': '概念索引',
  'Click to locate or create in the node universe': '点击在节点宇宙里定位或创建',
  Created: '已创建',
  'To create': '待创建',
  'Memory mode': '记忆模式',
  Coverage: '覆盖范围',
  'No masking': '不覆盖',
  'Full masking': '全覆盖',
  Reshuffle: '刷新随机分布',
}

export function appT(locale: Locale, key: string): string {
  if (locale === 'zh') return ZH[key] ?? key
  return key
}
