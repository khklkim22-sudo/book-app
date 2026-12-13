import * as React from "react"
import { cn } from "cn"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type TextFieldProps = React.ComponentProps<"input"> & {
  /** 입력창 위에 보이는 이름 */
  label: string
  /** 입력창 아래 오류 문구. 있으면 빨간 테두리 */
  error?: string
  /** true면 maxLength와 함께 오른쪽 아래에 "12 / 100" 글자 수 표시 */
  showCount?: boolean
}

// UI.md 5장 입력창: 위에 이름, 아래에 오류 문구
// showCount: 글자 수 제한이 있는 입력창의 "12 / 100" (UI.md 5장 글자 수 표시)
function TextField({ label, error, showCount, id, className, ...props }: TextFieldProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={inputId}>{label}</Label>
      <Input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {(error || showCount) && (
        <div className="flex justify-between gap-2">
          <p id={errorId} className="text-sub text-danger">
            {error}
          </p>
          {showCount && props.maxLength !== undefined && (
            <p className="shrink-0 text-sub text-text-sub">
              {String(props.value ?? "").length} / {props.maxLength}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export { TextField }
