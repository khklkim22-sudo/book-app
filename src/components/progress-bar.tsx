import { cn } from "cn"

// UI.md 5장 진행 막대: track 바탕 + progress 채움, 둥근 끝.
// 두께는 className으로 (책 상세 h-2 = 8px, 카드 안 h-1.5 = 6px)
function ProgressBar({ value, label, className }: { value: number; label: string; className?: string }) {
  const percent = Math.min(100, Math.max(0, Math.round(value)))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-track", className)}
    >
      <div className="h-full rounded-full bg-progress" style={{ width: `${percent}%` }} />
    </div>
  )
}

export { ProgressBar }
