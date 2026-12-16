"use client"

import { StarIcon } from "lucide-react"
import { cn } from "cn"

// UI.md 5장 별점: 별 5개, 고른 별까지 primary 채움, 나머지 track. 별 하나 누르는 영역 44px, 1점 단위
function StarRating({
  value,
  onChange,
  disabled,
  invalid,
  describedBy,
}: {
  value: number | null
  onChange: (value: number) => void
  disabled?: boolean
  /** 오류가 있을 때 true (화면 읽기 도구에 알림) */
  invalid?: boolean
  /** 오류 문구의 id */
  describedBy?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label="별점"
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className="-mx-2.5 flex"
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = value !== null && n <= value
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`별 ${n}개`}
            disabled={disabled}
            onClick={() => onChange(n)}
            className="flex size-11 items-center justify-center active:opacity-70 disabled:opacity-50"
          >
            <StarIcon
              aria-hidden
              className={cn("size-8", filled ? "fill-primary text-primary" : "fill-track text-track")}
            />
          </button>
        )
      })}
    </div>
  )
}

// UI.md 5장 별점(목록 보기 전용): 별 5개 16px 가로, 별점까지 primary 채움, 나머지 track. 누를 수 없음 (PRD F13)
// 화면 읽기 도구에는 "별점 4점"으로 읽힌다
function StarDisplay({ value, className }: { value: number; className?: string }) {
  return (
    <span role="img" aria-label={`별점 ${value}점`} className={cn("inline-flex items-center", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon
          key={n}
          aria-hidden
          className={cn("size-4", n <= value ? "fill-primary text-primary" : "fill-track text-track")}
        />
      ))}
    </span>
  )
}

export { StarDisplay, StarRating }
