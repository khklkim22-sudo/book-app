// 내 목표(월 기록일·연간 완독)를 불러온다 (PRD F7). 목표는 profiles에 한 사람당 하나씩, 비어 있으면 목표 없음.
// 독서 기록표 목표 카드와 홈 숫자 카드에서 함께 쓴다
import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

export type Goals = {
  /** 월 기록일 목표(1~31일). null이면 목표 없음 */
  monthlyRecordGoal: number | null;
  /** 연간 완독 목표(1~365권). null이면 목표 없음 */
  yearlyFinishGoal: number | null;
};

/** 불러오기에 실패하면 오류를 던진다(error.tsx가 받음). RLS로 내 프로필만 읽는다 */
export const getGoals = cache(async (): Promise<Goals> => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  const { data, error } = await supabase
    .from("profiles")
    .select("monthly_record_goal, yearly_finish_goal")
    .eq("user_id", userId ?? "")
    .maybeSingle();

  if (error) {
    console.error("목표 불러오기 실패", error.message, error.code, error.details);
    throw new Error("목표를 불러오지 못했어요");
  }

  return {
    monthlyRecordGoal: data?.monthly_record_goal ?? null,
    yearlyFinishGoal: data?.yearly_finish_goal ?? null,
  };
});
