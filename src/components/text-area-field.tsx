import * as React from "react"
import { cn } from "cn"

import { Label } from "@/components/ui/label"

type TextAreaFieldProps = React.ComponentProps<"textarea"> & {
  /** 입력창 위에 보이는 이름 */
  label: string
  /** 입력창 아래 오류 문구. 있으면 빨간 테두리 */
  error?: string
  /** 입력창 아래 안내 한 줄(sub, text-sub). 오류 문구가 있으면 오류만 보인다 */
  hint?: string
  /** 오른쪽 아래 글자 수 표시. 예: "120 / 300" (UI.md 5장 글자 수 표시) */
  count?: string
  /** 입력 박스 안 아래쪽 줄(예: 내 생각의 감정 고르기). 있으면 테두리가 입력창과 이 줄을 함께 감싼다 */
  footer?: React.ReactNode
}

// 입력창 글자·여백. 테두리·초점 표시는 footer가 없으면 입력창에, 있으면 감싸는 박스에
const TEXTAREA_BASE =
  "field-sizing-content min-h-24 w-full min-w-0 resize-none bg-transparent px-3 py-3 text-body text-text outline-none placeholder:text-text-sub disabled:cursor-not-allowed disabled:opacity-50"
const BOX =
  "rounded-lg border border-border bg-surface transition-colors"

// UI.md 5장 여러 줄 입력창: 한 줄 입력창(TextField)과 같은 모양, 높이 최소 96px, 줄이 늘면 함께 늘어남
// 위에 이름, 아래에 오류 문구 (기록 추가의 밑줄 문장·내 생각). 문장 카드는 안내 한 줄과 글자 수도
function TextAreaField({ label, error, hint, count, footer, id, className, ...props }: TextAreaFieldProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const describedBy = error ? errorId : hint ? hintId : undefined
  // 부르는 쪽이 aria-invalid를 직접 줄 수도 있다(내 생각: 오류 문구는 밑줄 문장 아래에만)
  const invalid = Boolean(error) || props["aria-invalid"] === true || props["aria-invalid"] === "true"

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={inputId}>{label}</Label>
      {footer ? (
        <div
          className={cn(
            BOX,
            "focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/20",
            invalid && "border-danger ring-3 ring-danger/15 focus-within:border-danger focus-within:ring-danger/15"
          )}
        >
          <textarea
            id={inputId}
            rows={3}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={describedBy}
            className={cn(TEXTAREA_BASE, "rounded-t-lg")}
            {...props}
          />
          {footer}
        </div>
      ) : (
        <textarea
          id={inputId}
          rows={3}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            TEXTAREA_BASE,
            BOX,
            "focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/20 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/15"
          )}
          {...props}
        />
      )}
      {(error || hint || count) && (
        <div className="flex justify-between gap-2">
          {error ? (
            <p id={errorId} className="text-sub text-danger">
              {error}
            </p>
          ) : (
            <p id={hintId} aria-live="polite" className="text-sub text-text-sub">
              {hint}
            </p>
          )}
          {count && <p className="shrink-0 text-sub text-text-sub">{count}</p>}
        </div>
      )}
    </div>
  )
}

export { TextAreaField }
