import Link from "next/link"

import { Card } from "@/components/card"
import { LoadingState, Skeleton } from "@/components/screen-states"

// UI.md 5장 숫자 카드: 이름(sub, text-sub) + 큰 숫자(stat, primary) + 단위(body). 홈·독서 기록표에서 함께 쓴다
// href가 있으면 카드 전체가 링크(누르는 동안 track 배경). 홈에서는 /stats로 간다 (PRD F7)
// goal이 있으면 숫자 아래에 "/ 목표 20일"(sub, text-sub). 홈에서 목표를 정했을 때만 (PRD F7)
// note가 있으면 숫자 아래에 그 글자(sub, text-sub). 홈 연속 기록 카드의 "최장 27일" (PRD F13)
function StatCard({
  label,
  value,
  unit,
  href,
  goal,
  note,
}: {
  label: string
  value: number
  unit: string
  href?: string
  goal?: number | null
  note?: string
}) {
  const content = (
    <>
      <p className="text-sub text-text-sub">{label}</p>
      <p>
        <span className="text-stat text-primary">{value}</span>
        <span className="ml-1 text-body">{unit}</span>
      </p>
      {goal != null && (
        <p className="text-sub text-text-sub">
          / 목표 {goal}
          {unit}
        </p>
      )}
      {note && <p className="text-sub text-text-sub">{note}</p>}
    </>
  )

  if (href) {
    return (
      <Link href={href} className="block rounded-lg">
        <Card className="flex h-full flex-col gap-1 active:bg-track">{content}</Card>
      </Link>
    )
  }
  return <Card className="flex flex-col gap-1">{content}</Card>
}

// 불러오는 동안: 숫자 카드 3개 자리에 회색 자리표시
function StatCardsSkeleton() {
  return (
    <LoadingState className="grid grid-cols-3 gap-2">
      {[0, 1, 2].map((i) => (
        <Card key={i} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-8 w-10" />
        </Card>
      ))}
    </LoadingState>
  )
}

export { StatCard, StatCardsSkeleton }
