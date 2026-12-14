import Link from "next/link";

import { Card } from "@/components/card";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";
import { getDailyActivitySummary } from "@/lib/daily-activity";
import { formatHomeDate, getBookDayCounts } from "./home-data";
import { HeatmapGrid, type HeatmapCell } from "./home-heatmap-grid";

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

// 홈 기록표 카드 (PRD F5, UI.md 4·5장): 최근 15주, 기록한 날 progress / 안 한 날 track.
// 칸 색: 완독 > 중단 > 기록 + 안내 한 줄. 오늘 칸 테두리, 칸을 누르면 아래 줄에 날짜·기록 수·완독 권수. 제목 줄 "자세히 ›"를 누르면 /stats (PRD F7)
export async function HomeHeatmap() {
  const { today, recordedDates, noteCounts } = await getDailyActivitySummary();
  const days = heatmapDays(today);
  // 기록표 첫 칸(15주 전 일요일)부터 오늘까지의 완독·중단 날짜
  const bookDays = await getBookDayCounts(days[0]!, today);
  const recordedCount = days.filter((day) => day && recordedDates.has(day)).length;
  const isNewAccount = recordedDates.size === 0;
  const cells: HeatmapCell[] = days.map((day) =>
    day
      ? {
          day,
          label: formatHomeDate(day),
          noteCount: noteCounts.get(day) ?? 0,
          finishedCount: bookDays.finished.get(day) ?? 0,
          stoppedCount: bookDays.stopped.get(day) ?? 0,
          isToday: day === today,
        }
      : null,
  );

  return (
    <Card className="flex flex-col gap-3">
      {/* 제목 줄을 누르면 독서 기록표(/stats)로 (PRD F7). 칸은 눌러서 그 날 결과를 보는 데 쓰므로 제목 줄만 링크 */}
      <Link
        href="/stats"
        className="-mx-2 -my-2 flex h-11 items-center justify-between rounded-lg px-2 active:bg-track"
      >
        <h2 className="text-subtitle">기록표</h2>
        <span className="text-sub text-text-sub">자세히 ›</span>
      </Link>

      <HeatmapGrid
        cells={cells}
        summary={`최근 ${WEEKS}주 · 기록한 날 ${recordedCount}일`}
      />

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
        {/* 15칸×14px + 14간격×4px = 266px, 7칸×14px + 6간격×4px = 122px */}
        <Skeleton className="h-30.5 w-66.5" />
        {/* 안내 한 줄, 아래 문구 한 줄 */}
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-40" />
      </LoadingState>
    </Card>
  );
}
