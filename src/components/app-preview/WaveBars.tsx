/**
 * 原样复刻自桌面端 E:\unyra\src\components\WaveBars.tsx：
 * 5 根竖条按 120ms 相位差依次起伏（动画定义在 unyra-app.css 的 .moji-wave，与 motion.css 一致）。
 */
const COUNT = 5
const STEP_MS = 120

interface Props {
  className?: string
}

export default function WaveBars({ className = '' }: Props) {
  return (
    <span className={`moji-wave ${className}`} aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => (
        <i key={i} style={{ animationDelay: `${i * STEP_MS}ms` }} />
      ))}
    </span>
  )
}
