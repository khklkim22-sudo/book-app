import * as React from "react"
import { cn } from "cn"

// UI.md 4장 카드: 흰 배경, 모서리 12px, border 1px, 그림자 없음, 안쪽 여백 16px
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn("rounded-lg border border-border bg-surface p-4", className)}
      {...props}
    />
  )
}

export { Card }
