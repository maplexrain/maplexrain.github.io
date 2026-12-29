/** 拓扑图共用几何：直角折线连接 + 文本宽度估算（确定性布局，不依赖 DOM 测量） */

/** 估算 SVG 文本宽度：CJK 按字号计，拉丁按 0.56 倍字号计 */
export function labelWidth(text: string, size = 11) {
  let width = 0
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0
    width += code > 0x2e80 ? size : size * 0.56
  }
  return width
}

/** 直角折线连接：先横后竖再横，转角带极小圆角；起点过长时自动收窄，避免与标签重叠 */
export function elbow(x1: number, y1: number, x2: number, y2: number, r = 7) {
  if (Math.abs(y2 - y1) < 1) return `M ${x1} ${y1} H ${x2}`
  const start = Math.min(x1, x2 - 2 * r - 4)
  const mx = Math.min((start + x2) / 2, x2 - r - 1)
  const dir = y2 > y1 ? 1 : -1
  return `M ${start} ${y1} H ${mx - r} Q ${mx} ${y1} ${mx} ${y1 + dir * r} V ${y2 - dir * r} Q ${mx} ${y2} ${mx + r} ${y2} H ${x2}`
}
