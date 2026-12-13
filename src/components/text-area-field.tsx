import * as React from "react"
import { cn } from "cn"

import { Label } from "@/components/ui/label"

type TextAreaFieldProps = React.ComponentProps<"textarea"> & {
  /** 입력창 위에 보이는 이름 */
  label: string
  /** 입력창 아래 오류 문구. 있으면 빨간 테두리 */
  error?: string
}

// UI.md 5장 여러 줄 입력창: 한 줄 입력창(TextField)과 같은 모양, 높이 최소 96px, 줄이 늘면 함께 늘어남
// 위에 이름, 아래에 오류 문구 (기록 추가의 밑줄 문장·내 생각)
function TextAreaField({ label, error, id, className, ...props }: TextAreaFieldProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={inputId}>{label}</Label>
      <textarea
        id={inputId}
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="field-sizing-content min-h-24 w-full min-w-0 resize-none rounded-lg border border-border bg-surface px-3 py-3 text-body text-text transition-colors outline-none placeholder:text-text-sub focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/15"
        {...props}
      />
      {error && (
        <p id={errorId} className="text-sub text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export { TextAreaField }
