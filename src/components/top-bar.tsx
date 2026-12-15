import Link from "next/link"
import { ChevronLeftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

// UI.md 5장 상단바 (1) 뒤로가기("‹ 서재") + 제목
// 돌아갈 주소가 정해져 있으면 backHref, 들어온 화면으로 돌아가야 하면 onBack(브라우저 코드에서만)
function BackTopBar({
  backLabel,
  title,
  ...back
}: {
  backLabel: string
  title?: string
} & ({ backHref: string } | { onBack: () => void })) {
  const backClass =
    "-ml-2 flex h-11 items-center gap-1 rounded-lg px-2 text-body text-text active:bg-track"
  const backContent = (
    <>
      <ChevronLeftIcon className="size-5" aria-hidden />
      {backLabel}
    </>
  )
  return (
    <header className="relative flex h-12 items-center">
      {"backHref" in back ? (
        <Link href={back.backHref} className={backClass}>
          {backContent}
        </Link>
      ) : (
        <button type="button" onClick={back.onBack} className={backClass}>
          {backContent}
        </button>
      )}
      {title && (
        <h1 className="absolute left-1/2 -translate-x-1/2 text-body font-bold">{title}</h1>
      )}
    </header>
  )
}

// UI.md 5장 상단바 (2) 취소(왼쪽) / 제목(가운데) / 저장(오른쪽, primary). 기록 추가 화면용
function ModalTopBar({
  title,
  onCancel,
  onSave,
  saveDisabled = false,
  saving = false,
}: {
  title: string
  onCancel: () => void
  onSave: () => void
  saveDisabled?: boolean
  saving?: boolean
}) {
  return (
    <header className="relative flex h-12 items-center justify-between">
      <Button variant="text" size="text" className="-ml-2 text-text-sub" onClick={onCancel}>
        취소
      </Button>
      <h1 className="absolute left-1/2 -translate-x-1/2 text-body font-bold">{title}</h1>
      <Button
        variant="text"
        size="text"
        className="-mr-2 font-bold text-primary"
        onClick={onSave}
        disabled={saveDisabled}
        loading={saving}
      >
        저장
      </Button>
    </header>
  )
}

export { BackTopBar, ModalTopBar }
