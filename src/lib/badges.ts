// 배지(PRD F18) 4종을 계산한다. 얻었는지는 저장하지 않고 열 때마다 계산한다(Q32)
// 조건이 깨지면(기록을 지우거나 완독을 되돌림) 다시 잠긴다
import "server-only";

import { getDailyActivitySummary } from "@/lib/daily-activity";
import { createClient } from "@/lib/supabase/server";

export type BadgeKey = "streak7" | "quotes100" | "streak30" | "month5";

export type Badge = {
  key: BadgeKey;
  /** "7일 연속" */
  name: string;
  /** 지금까지 온 만큼(최장 기록·밑줄 기록 수·한 달 최다 완독) */
  value: number;
  /** 얻는 기준 */
  goal: number;
  /** 진행 숫자 단위 "일"·"개"·"권" */
  unit: string;
  earned: boolean;
};

// 화면에 보이는 순서(구성안 그대로, Q31)
const BADGE_RULES: { key: BadgeKey; name: string; goal: number; unit: string }[] = [
  { key: "streak7", name: "7일 연속", goal: 7, unit: "일" },
  { key: "quotes100", name: "밑줄 100개", goal: 100, unit: "개" },
  { key: "streak30", name: "30일 연속", goal: 30, unit: "일" },
  { key: "month5", name: "한 달 5권", goal: 5, unit: "권" },
];

/** 완독 날짜 목록("YYYY-MM-DD")에서 가장 많이 완독한 달의 권수 */
export function countBestFinishMonth(finishedDates: string[]): number {
  const perMonth = new Map<string, number>();
  for (const date of finishedDates) {
    const month = date.slice(0, 7);
    perMonth.set(month, (perMonth.get(month) ?? 0) + 1);
  }
  return Math.max(0, ...perMonth.values());
}

/** 로그인한 사람의 배지 4개. 불러오기에 실패하면 오류를 던진다(/stats error.tsx가 받음) */
export async function getBadges(): Promise<Badge[]> {
  const supabase = await createClient();
  // RLS로 내 기록·내 책만 온다
  const [{ longestStreak }, quotes, finished] = await Promise.all([
    getDailyActivitySummary(),
    // 밑줄 문장이 있는 기록 수: AI 대화 헤더 "밑줄 N개"와 같은 기준
    supabase.from("notes").select("id", { count: "exact", head: true }).not("quote", "is", null),
    // 완독: 회고 카드와 같은 기준(지금 '완독' 상태이고 완독 날짜가 있음)
    supabase.from("user_books").select("finished_at").eq("status", "done").not("finished_at", "is", null),
  ]);

  const error = quotes.error ?? finished.error;
  if (error) {
    console.error("배지 불러오기 실패", error.message, error.code, error.details);
    throw new Error("배지를 불러오지 못했어요");
  }

  const values: Record<BadgeKey, number> = {
    streak7: longestStreak,
    quotes100: quotes.count ?? 0,
    streak30: longestStreak,
    month5: countBestFinishMonth((finished.data ?? []).map((row) => row.finished_at as string)),
  };

  return BADGE_RULES.map((rule) => {
    const value = values[rule.key];
    return { ...rule, value, earned: value >= rule.goal };
  });
}
