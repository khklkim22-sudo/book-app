import * as React from "react"
import { cn } from "cn"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type TextFieldProps = React.ComponentProps<"input"> & {
  /** 입력창 위에 보이는 이름 */
  label: string
  /** 입력창 아래 오류 문구. 있으면 빨간 테두리 */
  error?: string
}

// UI.md 5장 입력창: 위에 이름, 아래에 오류 문구
function TextField({ label, error, id, className, ...props }: TextFieldProps) {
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
      {error && (
        <p id={errorId} className="text-sub text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export { TextField }
