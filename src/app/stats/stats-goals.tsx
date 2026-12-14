import { countFinishedThisYear } from "@/app/(home)/home-data";
import { Card } from "@/components/card";
import { ProgressBar } from "@/components/progress-bar";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { getDailyActivitySummary } from "@/lib/daily-activity";
import { getGoals } from "@/lib/goals";

import { GoalSheet } from "./goal-sheet";

// 독서 기록표의 목표 카드 (PRD F7, UI.md 6장)
// 목표마다 "이번 달 기록일 18 / 20일" + 진행 막대 8px, 다 채우면 줄 끝 "달성"(primary). 못 채워도 경고색 없음
// 목표가 없는 항목은 "이번 달 기록일 18일 · 목표 없음"(막대 없음). 둘 다 없으면 "목표를 정해 보세요" + [목표 정하기]
export async function StatsGoals() {
  const [goals, { today, monthDays }] = await Promise.all([getGoals(), getDailyActivitySummary()]);
  const finished = await countFinishedThisYear(today.slice(0, 4));
  const { monthlyRecordGoal, yearlyFinishGoal } = goals;
  const noGoals = monthlyRecordGoal === null && yearlyFinishGoal === null;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-subtitle">목표</h2>
        {!noGoals && (
          <GoalSheet monthlyRecordGoal={monthlyRecordGoal} yearlyFinishGoal={yearlyFinishGoal} buttonVariant="text" />
        )}
      </div>

      {noGoals ? (
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-body text-text-sub">목표를 정해 보세요</p>
          <GoalSheet monthlyRecordGoal={null} yearlyFinishGoal={null} buttonVariant="primary" />
        </div>
      ) : (
        <>
          <GoalRow label="이번 달 기록일" value={monthDays} goal={monthlyRecordGoal} unit="일" />
          <GoalRow label="올해 완독" value={finished} goal={yearlyFinishGoal} unit="권" />
        </>
      )}
    </Card>
  );
}

function GoalRow({ label, value, goal, unit }: { label: string; value: number; goal: number | null; unit: string }) {
  if (goal === null) {
    return (
      <p className="text-body">
        {label} {value}
        {unit} <span className="text-text-sub">· 목표 없음</span>
      </p>
    );
  }

  const done = value >= goal;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-body">
          {label} {value} / {goal}
          {unit}
        </p>
        {done && <span className="text-sub font-bold text-primary">달성</span>}
      </div>
      <ProgressBar value={(value / goal) * 100} label={`${label} 목표 진행률`} className="h-2" />
    </div>
  );
}

// 불러오는 동안: 제목 줄 + 목표 두 줄(글자 + 막대) 자리에 회색 상자
export function StatsGoalsSkeleton() {
  return (
    <Card>
      <LoadingState className="flex flex-col gap-4">
        <Skeleton className="h-6 w-16" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-2 w-full" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-2 w-full" />
        </div>
      </LoadingState>
    </Card>
  );
}
