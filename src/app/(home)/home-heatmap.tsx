import Link from "next/link";

import { Card } from "@/components/card";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";
import { getDailyActivitySummary } from "@/lib/daily-activity";
import { formatHomeDate } from "./home-data";

const WEEKS = 15;

// "YYYY-MM-DD"에 days일을 더한 날짜. 시간대 영향을 받지 않도록 UTC로만 계산한다
function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** 기록표 칸 날짜들: 15열(주) × 7행(일요일~토요일). 맨 오른쪽 열이 이번 주. 오늘 뒤의 날은 null(그리지 않음) */
export function heatmapDays(today: string): (string | null)[] {
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0 = 일요일
  const firstSunday = addDays(today, -weekday - (WEEKS - 1) * 7);
  return Array.from({ length: WEEKS * 7 }, (_, i) => {
    const day = addDays(firstSunday, i);
    return day <= today ? day : null;
  });
}

// 홈 기록표 카드 (PRD F5, UI.md 5장): 최근 15주, 기록한 날 progress / 안 한 날 track. 1차는 눌러도 이동하지 않는다
export async function HomeHeatmap() {
  const { today, recordedDates } = await getDailyActivitySummary();
  const days = heatmapDays(today);
  const recordedCount = days.filter((day) => day && recordedDates.has(day)).length;
  const isNewAccount = recordedDates.size === 0;

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-subtitle">기록표</h2>

      {/* 위에서 아래로 일~토, 왼쪽에서 오른쪽으로 오래된 주 → 이번 주 */}
      <div className="grid grid-flow-col grid-rows-7 justify-start gap-1">
        {days.map((day, i) => {
          if (!day) return <div key={i} className="size-4" aria-hidden />;
          const recorded = recordedDates.has(day);
          const label = `${formatHomeDate(day)} ${recorded ? "기록함" : "기록 없음"}`;
          return (
            <div
              key={day}
              role="img"
              aria-label={label}
              title={label}
              className={`size-4 rounded-[3px] ${recorded ? "bg-progress" : "bg-track"}`}
            />
          );
        })}
      </div>

      <p className="text-sub text-text-sub">최근 {WEEKS}주 · 기록한 날 {recordedCount}일</p>

      {/* 기록이 한 번도 없는 새 계정: 경고색 없이 빈칸 + 첫 기록 안내 (PRD F5 완료 기준) */}
      {isNewAccount && (
        <div className="flex flex-col items-center gap-2 pt-2 text-center">
          <p className="text-body font-bold">아직 기록이 없어요</p>
          <p className="text-body text-text-sub">밑줄 한 줄을 남기면 오늘 칸이 채워져요.</p>
          <Link href="/notes/new" className={`mt-1 ${buttonVariants({ variant: "primary" })}`}>
            기록 추가
          </Link>
        </div>
      )}
    </Card>
  );
}

// 불러오는 동안: 제목은 그대로, 칸 자리에 회색 상자 하나
export function HomeHeatmapSkeleton() {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-subtitle">기록표</h2>
      <LoadingState className="flex flex-col gap-3">
        {/* 15칸×16px + 14간격×4px = 296px, 7칸×16px + 6간격×4px = 136px */}
        <Skeleton className="h-34 w-74" />
        <Skeleton className="h-4 w-40" />
      </LoadingState>
    </Card>
  );
}
