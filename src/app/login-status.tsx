// 임시 첫 화면에서 로그인 상태를 보여 주는 부분(로그인 확인용). 홈 화면(F5)을 만들 때 지운다.
import Link from "next/link";

import { getDailyActivitySummary } from "@/lib/daily-activity";
import { createClient } from "@/lib/supabase/server";

export async function LoginStatus() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (!userId) {
    return (
      <Link href="/login" className="text-body text-primary underline underline-offset-4">
        로그인하러 가기
      </Link>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("user_id", userId)
    .maybeSingle();

  return (
    <>
      <p className="text-body">{profile?.nickname ?? "이름 없음"}님으로 로그인됨</p>
      <ActivityCheck />
    </>
  );
}

// 기록 날짜 집계 확인용(F5 첫 단계). 홈 화면을 만들 때 이 파일과 함께 지운다
async function ActivityCheck() {
  const summary = await getDailyActivitySummary().catch(() => null);
  if (!summary) {
    return <p className="mt-2 text-sub text-text-sub">기록 날짜를 불러오지 못했어요</p>;
  }
  const { today, streak, monthDays, recordedDates } = summary;
  return (
    <p className="mt-2 text-sub text-text-sub">
      오늘 {today} · 연속 {streak}일 · 이번 달 {monthDays}일 · 기록한 날 모두 {recordedDates.size}일
    </p>
  );
}
