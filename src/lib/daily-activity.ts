// 홈 기록표(F5)·독서 기록표(F7)의 숫자를 계산한다: 연속 기록, 최장 기록, 이번 달 기록일, 기록한 날 전체, 기록한 날짜 목록.
// '기록한 날' = 기록(notes)이 1개 이상 있는 날(새벽 4시 기준, PRD Q13). 데이터는 daily_activity 뷰에서 읽는다.
import "server-only";

import { cache } from "react";

import { readingDay } from "@/lib/reading-day";
import { createClient } from "@/lib/supabase/server";

export type DailyActivitySummary = {
  /** 오늘(새벽 4시 기준) "2026-12-13" */
  today: string;
  /** 기록한 날짜들 "YYYY-MM-DD". 기록표 칸을 칠할 때 쓴다 */
  recordedDates: Set<string>;
  /** 날짜별 기록 수 "YYYY-MM-DD" → N. 기록표 칸을 눌렀을 때 쓴다 */
  noteCounts: Map<string, number>;
  /** 연속 기록 일수. 오늘 아직 안 썼으면 어제까지의 연속(PRD Q14) */
  streak: number;
  /** 이번 달(오늘이 속한 달) 기록한 날 수 */
  monthDays: number;
  /** 최장 기록: 지금까지 가장 길게 이어진 연속 기록일 수 (PRD F7) */
  longestStreak: number;
  /** 지금까지 기록한 날 전체 수 (PRD F7) */
  totalDays: number;
};

// "YYYY-MM-DD"에서 하루를 뺀 날짜. 시간대 영향을 받지 않도록 UTC로만 계산한다
export function previousDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/** 연속 기록: 오늘 썼으면 오늘부터, 아니면 어제부터 거꾸로 이어진 날 수 (PRD Q14) */
export function countStreak(recordedDates: Set<string>, today: string): number {
  let day = recordedDates.has(today) ? today : previousDay(today);
  let streak = 0;
  while (recordedDates.has(day)) {
    streak += 1;
    day = previousDay(day);
  }
  return streak;
}

/** 최장 기록: 기록한 날짜들 중 하루도 빠짐없이 이어진 가장 긴 구간의 날 수 (PRD F7) */
export function countLongestStreak(recordedDates: Set<string>): number {
  let longest = 0;
  for (const day of recordedDates) {
    // 이어진 구간의 첫날(전날에 기록이 없는 날)에서만 앞으로 세어 나간다
    if (recordedDates.has(previousDay(day))) continue;
    let length = 0;
    let d = day;
    while (recordedDates.has(d)) {
      length += 1;
      d = nextDay(d);
    }
    if (length > longest) longest = length;
  }
  return longest;
}

// "YYYY-MM-DD"에 하루를 더한 날짜 (UTC로만 계산)
export function nextDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

/** 오늘이 속한 달("YYYY-MM")에 기록한 날 수 */
export function countMonthDays(recordedDates: Set<string>, today: string): number {
  const month = today.slice(0, 7);
  let count = 0;
  for (const day of recordedDates) {
    if (day.startsWith(month)) count += 1;
  }
  return count;
}

/** 로그인한 사람의 기록 날짜를 불러와 숫자를 계산한다. 불러오기에 실패하면 오류를 던진다(error.tsx가 받음)
 * cache: 홈의 숫자 카드와 기록표가 함께 불러도 한 번의 화면 요청 안에서는 한 번만 읽는다 */
export const getDailyActivitySummary = cache(async (): Promise<DailyActivitySummary> => {
  const supabase = await createClient();
  // RLS로 내 행만 온다. 날짜마다 한 줄이라 적다
  // (Supabase는 한 번에 최대 1000줄까지 주므로, 기록한 날이 1000일을 넘으면 그때 나눠 불러오기로 바꾼다)
  const { data, error } = await supabase
    .from("daily_activity")
    .select("activity_date, note_count")
    .order("activity_date", { ascending: false });

  if (error) throw new Error(`기록 날짜를 불러오지 못했어요: ${error.message}`);

  const today = readingDay();
  const recordedDates = new Set(data.map((row) => row.activity_date as string));
  const noteCounts = new Map(data.map((row) => [row.activity_date as string, Number(row.note_count)]));

  return {
    today,
    recordedDates,
    noteCounts,
    streak: countStreak(recordedDates, today),
    monthDays: countMonthDays(recordedDates, today),
    longestStreak: countLongestStreak(recordedDates),
    totalDays: recordedDates.size,
  };
});
