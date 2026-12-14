// 기록표 칸 데이터: 홈(최근 15주, PRD F5)과 독서 기록표(최근 20주·월간 달력, PRD F7)가 함께 쓴다
import "server-only";

import type { HeatmapCell } from "@/components/heatmap-grid";
import { getDailyActivitySummary } from "@/lib/daily-activity";
import { formatHomeDate } from "@/lib/day-format";
import { createClient } from "@/lib/supabase/server";

// "YYYY-MM-DD"에 days일을 더한 날짜. 시간대 영향을 받지 않도록 UTC로만 계산한다
function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** 기록표 칸 날짜들: weeks열(주) × 7행(일요일~토요일). 맨 오른쪽 열이 이번 주. 오늘 뒤의 날은 null(그리지 않음) */
export function heatmapDays(today: string, weeks: number): (string | null)[] {
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0 = 일요일
  const firstSunday = addDays(today, -weekday - (weeks - 1) * 7);
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const day = addDays(firstSunday, i);
    return day <= today ? day : null;
  });
}

export type BookDayCounts = {
  /** 날짜별 완독한 책 수 */
  finished: Map<string, number>;
  /** 날짜별 중단한 책 수 */
  stopped: Map<string, number>;
};

// 날짜 칸 하나("finished_at"/"stopped_at")가 from~to 사이인 내 책들을 날짜별로 센다
async function countBooksByDay(column: "finished_at" | "stopped_at", from: string, to: string) {
  const supabase = await createClient();
  // RLS로 내 책만 온다
  const { data, error } = await supabase.from("user_books").select(column).gte(column, from).lte(column, to);

  if (error) {
    console.error(`${column} 불러오기 실패`, error.message, error.code, error.details);
    throw new Error("완독·중단 날짜를 불러오지 못했어요");
  }
  const counts = new Map<string, number>();
  for (const row of data as Record<string, string>[]) {
    const day = row[column];
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return counts;
}

/** from~to(둘 다 포함, "YYYY-MM-DD") 사이에 완독·중단한 책 수를 날짜별로. 기록표 칸 색에 쓴다 (PRD F5)
 * 올해 완독과 같은 기준: 날짜(finished_at·stopped_at)가 남아 있으면 지금 상태와 상관없이 센다 */
export async function getBookDayCounts(from: string, to: string): Promise<BookDayCounts> {
  const [finished, stopped] = await Promise.all([
    countBooksByDay("finished_at", from, to),
    countBooksByDay("stopped_at", from, to),
  ]);
  return { finished, stopped };
}

/** 최근 weeks주 기록표 칸들 + 그 안에서 기록한 날 수 + 기록이 한 번도 없는 새 계정인지 */
export async function getHeatmapData(weeks: number): Promise<{
  cells: HeatmapCell[];
  recordedCount: number;
  isNewAccount: boolean;
}> {
  const { today, recordedDates, noteCounts } = await getDailyActivitySummary();
  const days = heatmapDays(today, weeks);
  // 기록표 첫 칸(weeks주 전 일요일)부터 오늘까지의 완독·중단 날짜
  const bookDays = await getBookDayCounts(days[0]!, today);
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

  return {
    cells,
    recordedCount: days.filter((day) => day && recordedDates.has(day)).length,
    isNewAccount: recordedDates.size === 0,
  };
}

export type DayActivity = {
  noteCount: number;
  finishedCount: number;
  stoppedCount: number;
};

/** 월간 달력용 (PRD F7): 기록·완독·중단이 있었던 모든 날 + 오늘 + 가장 이른 달("YYYY-MM").
 * 가장 이른 달 = 처음 기록·완독·중단한 달, 아무것도 없으면 이번 달. 화면에서 달을 바꿀 때 다시 불러오지 않도록 한 번에 보낸다 */
export async function getCalendarData(): Promise<{
  today: string;
  firstMonth: string;
  days: Record<string, DayActivity>;
}> {
  const { today, noteCounts } = await getDailyActivitySummary();
  // 날짜가 비어 있는(null) 책은 gte에서 빠진다
  const bookDays = await getBookDayCounts("1900-01-01", today);

  const days: Record<string, DayActivity> = {};
  const entry = (day: string) => (days[day] ??= { noteCount: 0, finishedCount: 0, stoppedCount: 0 });
  for (const [day, n] of noteCounts) entry(day).noteCount = n;
  for (const [day, n] of bookDays.finished) entry(day).finishedCount = n;
  for (const [day, n] of bookDays.stopped) entry(day).stoppedCount = n;

  const earliest = Object.keys(days).sort()[0] ?? today;
  return { today, firstMonth: earliest.slice(0, 7), days };
}
