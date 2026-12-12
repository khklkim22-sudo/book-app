import * as React from "react"

import { Button } from "@/components/ui/button"

// UI.md 5장 하단 고정 버튼: 주 버튼 모양, 높이 52px, 화면 아래 고정 (기록 추가 [기록 저장]).
// 영역 높이 84px(위 12 + 버튼 52 + 아래 20). 이 버튼이 있는 화면은 내용 아래에 pb-21 여백을 둔다
function FixedBottomButton(props: React.ComponentProps<typeof Button>) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-app bg-bg px-5 pt-3 pb-5">
      <Button size="lg" className="w-full" {...props} />
    </div>
  )
}

export { FixedBottomButton }
