"use client"

import { cn } from "cn"

// UI.md 5장 세그먼트(입력 방식 전환: 사진으로 / 직접 입력)
// track 바탕 상자 안에 칸을 나란히. 고른 칸 = 흰 배경 + border 테두리 + text 굵게, 나머지 = text-sub
// 칸 높이 44px(누르는 영역), 바깥 여백 4px, 모서리 12px, 그림자 없음
function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  disabled,
  className,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  /** 화면 읽기 프로그램용 이름. 예: "입력 방식" */
  label: string
  disabled?: boolean
  className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-track p-1", className)}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-11 rounded-lg border text-body transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              selected
                ? "border-border bg-surface font-bold text-text"
                : "border-transparent text-text-sub active:bg-border"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export { SegmentedControl }
