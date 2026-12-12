"use client"

// 공통 부품 확인용 임시 화면: 기록 추가 화면처럼 상단바(취소/제목/저장) + 하단 고정 버튼, 하단 탭 없음
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { FixedBottomButton } from "@/components/fixed-bottom-button"
import { TextField } from "@/components/text-field"
import { ModalTopBar } from "@/components/top-bar"

export default function PreviewFixedPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 1500))
    setSaving(false)
    toast.success("기록을 저장했어요")
  }

  return (
    <main className="flex flex-col gap-6 px-5 pb-21">
      <ModalTopBar title="기록 추가" onCancel={() => router.back()} onSave={save} saving={saving} />
      <TextField label="페이지" inputMode="numeric" className="w-24" />
      <TextField label="내 생각" placeholder="떠오른 생각을 적어 보세요" />
      <FixedBottomButton loading={saving} onClick={save}>
        기록 저장
      </FixedBottomButton>
    </main>
  )
}
