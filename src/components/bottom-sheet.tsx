"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

// UI.md 5장 바텀 시트: 화면 아래에서 올라오는 창. 흰 배경, 위쪽 모서리 12px.
// 짧은 입력(상태 변경, 읽은 페이지 입력, 완독 처리)에만 쓴다.
// 바깥(어두운 부분)을 누르거나 뒤로가기·Esc를 누르면 닫힌다
function BottomSheet({
  open,
  onOpenChange,
  trigger,
  title,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** 시트를 여는 버튼 */
  trigger: React.ReactElement
  /** 시트 맨 위 제목 */
  title: string
  children: React.ReactNode
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <DialogPrimitive.Trigger render={trigger} />
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-text/40 duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Popup className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-app flex-col gap-4 rounded-t-lg bg-surface px-5 pt-5 pb-8 text-text outline-none duration-200 data-open:animate-in data-open:slide-in-from-bottom data-closed:animate-out data-closed:slide-out-to-bottom">
          <DialogPrimitive.Title className="text-subtitle">{title}</DialogPrimitive.Title>
          {children}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { BottomSheet }
