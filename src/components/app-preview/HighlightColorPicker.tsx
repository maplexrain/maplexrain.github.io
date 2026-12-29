/**
 * 原样复刻自桌面端 E:\unyra\src\components\learn\selection\HighlightColorPicker.tsx。
 */
import { useI18n } from '../../i18n'
import {
  HIGHLIGHT_COLORS,
  highlightSwatchColor,
  appT,
  type HighlightColorKey,
} from './appT'

interface SwatchesProps {
  value?: HighlightColorKey
  onChange: (color: HighlightColorKey) => void
  size?: 'sm' | 'md'
  className?: string
}

export function HighlightSwatches({ value, onChange, size = 'md', className }: SwatchesProps) {
  const { locale } = useI18n()
  const active = value === undefined ? undefined : value
  return (
    <div className={`moji-hl-swatches ${className ?? ''}`} role="group" aria-label={appT(locale, 'Highlight color')} data-highlight-swatches>
      {HIGHLIGHT_COLORS.map((def) => {
        const selected = active === def.key
        const swatch = def.key === 'theme' ? undefined : highlightSwatchColor(def.key)
        return (
          <button
            key={def.key}
            type="button"
            className={`moji-hl-swatch ${def.key === 'theme' ? 'moji-hl-swatch-theme' : ''} ${size === 'sm' ? 'is-sm' : ''} ${selected ? 'is-active' : ''}`}
            style={swatch ? { backgroundColor: swatch } : undefined}
            aria-label={appT(locale, def.label)}
            aria-pressed={active === undefined ? undefined : selected}
            title={appT(locale, def.label)}
            data-highlight-color={def.key}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation()
              onChange(def.key)
            }}
          />
        )
      })}
    </div>
  )
}

/** Secondary menu content shown when hovering the selection menu's "mark" item. */
export function HighlightColorMenu({ onPick }: { onPick: (color: HighlightColorKey) => void }) {
  const { locale } = useI18n()
  return (
    <div className="moji-hl-menu flex items-center gap-2" data-highlight-submenu>
      <span className="moji-hl-menu-label">{appT(locale, 'Highlight color')}</span>
      <HighlightSwatches size="sm" onChange={onPick} />
    </div>
  )
}
