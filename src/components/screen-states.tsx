import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"

// UI.md 8장 화면 상태. 모든 데이터 화면에 로딩·빈 화면·오류를 함께 만든다.

/** 로딩 중 내용이 들어갈 자리에 두는 회색(track) 상자. 크기는 className으로 (예: "h-4 w-32") */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn("animate-pulse rounded-lg bg-track", className)}
      {...props}
    />
  )
}

/** 자리표시들을 감싸는 틀. 화면 읽기 프로그램에 "불러오는 중"을 알려 준다 */
function LoadingState({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">불러오는 중</span>
      {children}
    </div>
  )
}

/** 데이터 없음: 안내 문구 + 다음 행동 버튼 (예: 서재가 비었을 때 '책 검색') */
function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ComponentType<{ className?: string }>
  title: string
  description?: string
  /** 다음 행동 버튼. 예: <Button>책 검색</Button> */
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col items-center gap-2 px-5 py-8 text-center", className)}>
      {Icon && <Icon className="mb-2 size-8 text-text-sub" aria-hidden />}
      <p className="text-body font-bold">{title}</p>
      {description && <p className="text-body text-text-sub">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

/** 오류: 쉬운 말로 이유 + [다시 시도] */
function ErrorState({
  message = "인터넷 연결을 확인하고 다시 시도해 주세요.",
  onRetry,
  retrying = false,
  className,
}: {
  message?: string
  onRetry: () => void
  retrying?: boolean
  className?: string
}) {
  return (
    <div role="alert" className={cn("flex flex-col items-center gap-2 px-5 py-8 text-center", className)}>
      <p className="text-body font-bold">불러오지 못했어요</p>
      <p className="text-body text-text-sub">{message}</p>
      <Button variant="secondary" className="mt-3" onClick={onRetry} loading={retrying}>
        다시 시도
      </Button>
    </div>
  )
}

export { Skeleton, LoadingState, EmptyState, ErrorState }
