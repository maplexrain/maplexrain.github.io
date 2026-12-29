/** 应用内「学习目标」专用靶心图标（与 `src/components/Bullseye.tsx` 一致） */
export default function Bullseye({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="12" r="5.1" opacity="0.72" />
      <circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" />
      <path d="M12 1.3v1.3M12 21.4v1.3M1.3 12h1.3M21.4 12h1.3" opacity="0.85" />
    </svg>
  )
}
