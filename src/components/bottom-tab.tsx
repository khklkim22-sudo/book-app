"use client"

import { Suspense } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpenIcon, HouseIcon, MessageCircleIcon, PlusIcon, UserIcon } from "lucide-react"
import { cn } from "cn"

import { useTourBookId } from "@/components/tour/tour-store"

const TABS = [
  {
    href: "/",
    label: "홈",
    icon: HouseIcon,
    // 독서 기록표(/stats)는 홈 하위 화면이라 '홈' 탭 (UI.md 6장)
    match: (p: string) => p === "/" || p.startsWith("/stats"),
  },
  {
    href: "/library",
    label: "서재",
    icon: BookOpenIcon,
    // 책 상세(/books/...)도 '서재' 탭 (UI.md 6장)
    match: (p: string) => p.startsWith("/library") || p.startsWith("/books"),
  },
  { href: "/notes/new", label: "기록 추가", icon: PlusIcon, match: () => false, center: true },
  // 2단계 F9: AI 대화 탭
  { href: "/chat", label: "AI 대화", icon: MessageCircleIcon, match: (p: string) => p.startsWith("/chat") },
  { href: "/me", label: "내 정보", icon: UserIcon, match: (p: string) => p.startsWith("/me") },
]

// UI.md 5장 하단 탭: 높이 84px, 홈 / 서재 / (+) / AI 대화 / 내 정보 (5칸 같은 폭).
// 이 탭이 있는 화면은 내용 아래에 pb-21(84px) 여백을 둔다.
// /books/[id]처럼 주소가 바뀌는 화면은 현재 주소를 화면을 그린 뒤에 알 수 있어서,
// 그 전까지는 현재 탭 표시 없이 보여 준다(Suspense)
function BottomTab() {
  return (
    <Suspense fallback={<BottomTabView pathname={null} />}>
      <CurrentBottomTab />
    </Suspense>
  )
}

function CurrentBottomTab() {
  return <BottomTabView pathname={usePathname()} />
}

function BottomTabView({ pathname }: { pathname: string | null }) {
  // 따라 하기 4단계(PRD F20): (+)를 누르면 3단계에서 담은 책이 골라진 채로 기록 추가
  const tourBookId = useTourBookId()
  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto h-21 max-w-app border-t border-border bg-surface"
    >
      <ul className="grid h-full grid-cols-5">
        {TABS.map(({ href, label, icon: Icon, match, center }) => {
          const active = pathname !== null && match(pathname)
          return (
            <li key={href}>
              <Link
                href={center && tourBookId ? `${href}?book=${tourBookId}` : href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-start gap-1 pt-2 text-sub",
                  active ? "font-bold text-primary" : "text-text-sub"
                )}
              >
                {center ? (
                  // data-tour: 따라 하기 4단계가 가리키는 (+) 버튼 (PRD F20)
                  <span
                    data-tour="add-note"
                    className="flex size-12 -translate-y-1.5 items-center justify-center rounded-full bg-primary text-surface active:bg-primary/80"
                  >
                    <Icon className="size-6" aria-hidden />
                  </span>
                ) : (
                  <span className="flex size-8 items-center justify-center">
                    <Icon className="size-6" aria-hidden />
                  </span>
                )}
                <span className={center ? "-mt-1.5" : undefined}>{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { BottomTab }
