import Link from "next/link";
import { CheckIcon, ScanBarcodeIcon } from "lucide-react";
import { cn } from "cn";

import { Card } from "@/components/card";
import { buttonVariants } from "@/components/ui/button";

import { TourAutoStart } from "@/components/tour/tour-auto-start";

import { getFirstSteps, getTourDone } from "./home-data";

// 홈 '첫 걸음' 카드 (PRD F11 온보딩, UI.md 홈 '첫 걸음'): 책·기록이 없을 때만 홈 맨 위에.
// ① 첫 책 담기 → ② 첫 기록 남기기. 지금 할 단계에만 버튼, 한 단계는 체크 + 흐린 글자, 둘 다 하면 사라진다.
// 불러오는 중에는 자리표시 없이 비워 둔다(기존 사용자에게 깜빡이지 않게)
export async function HomeFirstSteps() {
  const { hasBook, hasNote, show } = await getFirstSteps();
  if (!show) return null;
  // 따라 하기(PRD F20): 끝내거나 건너뛴 적이 없으면 자동으로 시작. 책이 없으면 1단계부터
  // (책은 있고 기록이 없으면 4단계부터 — F20 체크리스트 3번에서 4단계를 만들면 켠다)
  const tourDone = await getTourDone();

  return (
    <Card className="flex flex-col gap-3">
      {!tourDone && !hasBook && <TourAutoStart step={1} />}
      <div className="flex flex-col gap-1">
        <h2 className="text-subtitle">시작해 볼까요?</h2>
        <p className="text-body text-text-sub">책 한 권을 담고 밑줄 한 줄을 남겨 보세요.</p>
      </div>

      <ol className="flex flex-col gap-3">
        <Step number={1} label="첫 책 담기" state={hasBook ? "done" : "current"}>
          <div className="flex flex-wrap gap-2">
            <Link href="/library/search" className={buttonVariants({ variant: "primary" })} data-tour="home-search">
              책 검색
            </Link>
            <Link href="/library/scan" className={buttonVariants({ variant: "secondary" })}>
              <ScanBarcodeIcon className="size-5" aria-hidden />
              바코드로 찾기
            </Link>
          </div>
        </Step>

        <Step number={2} label="첫 기록 남기기" state={hasNote ? "done" : hasBook ? "current" : "todo"}>
          <Link href="/notes/new" className={buttonVariants({ variant: "primary" })}>
            기록 추가
          </Link>
        </Step>
      </ol>
    </Card>
  );
}

type StepState = "done" | "current" | "todo";

// 단계 한 줄: 왼쪽 원 24px + 이름. 지금 할 단계(current)에만 아래 버튼(children)
function Step({
  number,
  label,
  state,
  children,
}: {
  number: number;
  label: string;
  state: StepState;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full border text-sub",
            state === "done" && "border-primary bg-primary text-surface",
            state === "current" && "border-primary font-bold text-primary",
            state === "todo" && "border-border text-text-sub"
          )}
        >
          {state === "done" ? <CheckIcon className="size-4" /> : number}
        </span>
        <span className={cn("text-body", state === "done" ? "text-text-sub" : "text-text")}>
          {label}
          {/* 화면 읽기 프로그램용 단계 상태 */}
          <span className="sr-only">{state === "done" ? " (완료)" : state === "current" ? " (지금 할 일)" : ""}</span>
        </span>
      </div>
      {state === "current" && <div className="pl-8">{children}</div>}
    </li>
  );
}
