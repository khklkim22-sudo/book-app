"use client"

// 공통 부품 확인용 임시 화면. 실제 화면들이 만들어지면 지운다.
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { BookOpenIcon } from "lucide-react"

import { BottomTab } from "@/components/bottom-tab"
import { Card } from "@/components/card"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { EmptyState, ErrorState, LoadingState, Skeleton } from "@/components/screen-states"
import { TextField } from "@/components/text-field"
import { BackTopBar } from "@/components/top-bar"
import { Button } from "@/components/ui/button"

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function PreviewPage() {
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState("")
  const [screen, setScreen] = useState<"loading" | "empty" | "error">("loading")
  const [retrying, setRetrying] = useState(false)

  async function fakeRetry() {
    setRetrying(true)
    await wait(1500)
    setRetrying(false)
    setScreen("loading")
  }
  const pageNum = Number(page)
  const pageError =
    page !== "" && (!Number.isInteger(pageNum) || pageNum < 0 || pageNum > 280)
      ? "0부터 280 사이의 숫자를 입력해 주세요"
      : undefined

  async function fakeSave() {
    setLoading(true)
    await wait(1500)
    setLoading(false)
    toast.success("저장했어요")
  }

  return (
    <main className="flex flex-col gap-6 px-5 pb-21">
      <BackTopBar backHref="/" backLabel="홈" title="부품 미리보기" />

      <section className="flex flex-col gap-2">
        <h2 className="text-subtitle">글자 크기</h2>
        <p className="text-title">제목 24px</p>
        <p className="text-title-book">책 제목 20px</p>
        <p className="text-subtitle">소제목 17px</p>
        <p className="text-stat text-primary">28</p>
        <p className="text-body">본문 15px</p>
        <p className="text-sub text-text-sub">보조 글자 13px</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-subtitle">버튼</h2>
        <Button loading={loading} onClick={fakeSave}>
          {loading ? "저장 중" : "주 버튼 (누르면 1.5초 로딩 후 알림)"}
        </Button>
        <Button variant="secondary">보조 버튼</Button>
        <div className="flex gap-2">
          <Button variant="text" size="text">
            텍스트 버튼
          </Button>
          <Button variant="danger" size="text">
            위험 버튼
          </Button>
          <Button disabled size="text" variant="text">
            누를 수 없음
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-subtitle">입력창</h2>
        <TextField label="책 제목" placeholder="제목, 저자로 책 추가" />
        <TextField
          label="읽은 페이지 (281 이상을 넣어 보세요)"
          inputMode="numeric"
          className="w-60"
          value={page}
          onChange={(e) => setPage(e.target.value)}
          error={pageError}
        />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-subtitle">카드</h2>
        <Card className="flex flex-col gap-1">
          <p className="text-body font-bold">불편한 편의점</p>
          <p className="text-sub text-text-sub">김호연 · 280쪽</p>
        </Card>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-subtitle">확인창 · 알림 메시지</h2>
        <ConfirmDialog
          trigger={<Button variant="danger">기록 삭제</Button>}
          title="이 기록을 삭제할까요?"
          description="삭제한 기록은 되돌릴 수 없어요."
          confirmLabel="삭제"
          onConfirm={async () => {
            await wait(1000)
            toast("기록을 삭제했어요")
          }}
        />
        <Button variant="secondary" onClick={() => toast.error("저장하지 못했어요. 다시 시도해 주세요")}>
          오류 알림 띄우기
        </Button>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-subtitle">화면 상태</h2>
        <div className="flex gap-2">
          {(["loading", "empty", "error"] as const).map((s) => (
            <Button
              key={s}
              size="text"
              variant={screen === s ? "primary" : "secondary"}
              className="flex-1"
              onClick={() => setScreen(s)}
            >
              {{ loading: "로딩", empty: "빈 화면", error: "오류" }[s]}
            </Button>
          ))}
        </div>
        <Card>
          {screen === "loading" && (
            <LoadingState className="flex gap-3">
              <Skeleton className="h-[74px] w-13" />
              <div className="flex flex-1 flex-col gap-2 pt-1">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="mt-2 h-1.5 w-full" />
              </div>
            </LoadingState>
          )}
          {screen === "empty" && (
            <EmptyState
              icon={BookOpenIcon}
              title="아직 서재가 비어 있어요"
              description="읽고 있는 책을 검색해서 추가해 보세요."
              action={<Button>책 검색</Button>}
            />
          )}
          {screen === "error" && <ErrorState onRetry={fakeRetry} retrying={retrying} />}
        </Card>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-subtitle">다른 상단바 · 하단 고정 버튼</h2>
        <Link href="/preview/fixed" className="text-body text-primary underline underline-offset-4">
          기록 추가 화면 모양 보기 ›
        </Link>
      </section>

      <BottomTab />
    </main>
  )
}
