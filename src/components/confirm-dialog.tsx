"use client"

import * as React from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type ConfirmDialogProps = {
  /** 확인창을 여는 버튼. 없으면 open·onOpenChange로 연다(예: 파일을 고른 뒤) */
  trigger?: React.ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title: string
  description?: string
  /** 확인 버튼 글자 (예: "삭제") */
  confirmLabel: string
  /** 확인을 누르면 실행. 끝날 때까지 확인 버튼에 로딩 표시 */
  onConfirm: () => void | Promise<void>
  /** 확인 버튼 모양. 기본 danger-solid(되돌릴 수 없는 삭제). 백업 되살리기(F21)처럼 지우지 않는 동작은 primary */
  confirmVariant?: "danger-solid" | "primary"
}

// UI.md 5장 확인창: 되돌릴 수 없는 동작(계정 삭제, 기록 삭제)에만. 취소 + 확인(danger).
// 예외: 백업 되살리기(F21)는 확인 버튼 primary
function ConfirmDialog({
  trigger,
  open: openProp,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  confirmVariant = "danger-solid",
}: ConfirmDialogProps) {
  const [innerOpen, setInnerOpen] = React.useState(false)
  const open = openProp ?? innerOpen
  function setOpen(next: boolean) {
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next)
  }
  const [pending, setPending] = React.useState(false)

  async function handleConfirm() {
    setPending(true)
    try {
      await onConfirm()
      setOpen(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      {trigger && <AlertDialogTrigger render={trigger} />}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>취소</AlertDialogCancel>
          <AlertDialogAction variant={confirmVariant} loading={pending} onClick={handleConfirm}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { ConfirmDialog }
