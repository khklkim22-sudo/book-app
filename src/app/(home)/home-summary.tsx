import { Suspense } from "react";

import { LoadingState, Skeleton } from "@/components/screen-states";
import { StatCard, StatCardsSkeleton } from "@/components/stat-card";
import { getDailyActivitySummary } from "@/lib/daily-activity";
import { formatHomeDate } from "@/lib/day-format";
import { getGoals } from "@/lib/goals";
import { countFinishedThisYear } from "./home-data";
import { HomeFirstSteps } from "./home-first-steps";

const TITLE = "오늘도 한 줄 남겨볼까요?";

// 홈 위쪽: 날짜(새벽 4시 기준) + 제목 + (책·기록이 없을 때만) 첫 걸음 카드(PRD F11) + 숫자 카드 3개
export async function HomeSummary() {
  // 현재 시각은 Supabase 연결(요청 시점 표시) 뒤에 읽어야 해서 차례로 불러온다. 올해 = 오늘(새벽 4시 기준)의 연도
  const summary = await getDailyActivitySummary();
  const [finished, goals] = await Promise.all([countFinishedThisYear(summary.today.slice(0, 4)), getGoals()]);

  // 연속 기록이 끊겼을 때만 "다시 시작해 볼까요?". 기록이 한 번도 없으면 문구 없음 (DECISIONS 2026-12-13)
  const showRestart = summary.streak === 0 && summary.recordedDates.size > 0;
  // 최장 기록은 기록이 한 번이라도 있을 때만 (PRD F13)
  const longestNote = summary.recordedDates.size > 0 ? `최장 ${summary.longestStreak}일` : undefined;

  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-sub text-text-sub">{formatHomeDate(summary.today)}</p>
        <h1 className="text-title">{TITLE}</h1>
      </div>

      {/* 첫 걸음 카드(PRD F11): 불러오는 중에는 자리표시 없이 비워 둔다 */}
      <Suspense fallback={null}>
        <HomeFirstSteps />
      </Suspense>

      <div className="flex flex-col gap-2">
        {/* 누르면 독서 기록표(/stats)로 (PRD F7) */}
        <div className="grid grid-cols-3 gap-2">
          <StatCard label="연속 기록" value={summary.streak} unit="일" href="/stats" note={longestNote} />
          <StatCard
            label="이번 달 기록일"
            value={summary.monthDays}
            unit="일"
            href="/stats"
            goal={goals.monthlyRecordGoal}
          />
          <StatCard label="올해 완독" value={finished} unit="권" href="/stats" goal={goals.yearlyFinishGoal} />
        </div>
        {showRestart && <p className="text-sub text-text-sub">다시 시작해 볼까요?</p>}
      </div>
    </>
  );
}

// 불러오는 동안: 제목은 그대로, 날짜·숫자 자리에 회색 자리표시
export function HomeSummarySkeleton() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <LoadingState>
          <Skeleton className="h-5 w-32" />
        </LoadingState>
        <h1 className="text-title">{TITLE}</h1>
      </div>
      <StatCardsSkeleton />
    </>
  );
}
