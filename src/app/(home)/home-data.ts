// 홈 숫자 카드에 쓰는 값 (PRD F5)
import "server-only";

import { createClient } from "@/lib/supabase/server";

/** 올해(year, 예: "2026") 완독 날짜가 있는 책 수. 완독 후 다른 상태로 바꿔도 완독 날짜가 남아 있으면 센다 (PRD F5) */
export async function countFinishedThisYear(year: string): Promise<number> {
  const supabase = await createClient();
  // RLS로 내 책만 센다. head: true는 책 내용 없이 개수만 받아 온다
  const { count, error } = await supabase
    .from("user_books")
    .select("id", { count: "exact", head: true })
    .gte("finished_at", `${year}-01-01`)
    .lte("finished_at", `${year}-12-31`);

  if (error) {
    console.error("올해 완독 수 불러오기 실패", error.message, error.code, error.details);
    throw new Error("올해 완독 수를 불러오지 못했어요");
  }
  return count ?? 0;
}

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

/** "2026-12-13" → "12월 13일 일요일" */
export function formatHomeDate(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 ${WEEKDAYS[date.getUTCDay()]}`;
}
