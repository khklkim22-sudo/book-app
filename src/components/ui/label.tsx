"use client"

import * as React from "react"
import { cn } from "cn"

// UI.md 5장 입력창 위의 이름
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn("flex items-center gap-2 text-sub font-medium text-text select-none", className)}
      {...props}
    />
  )
}

export { Label }
