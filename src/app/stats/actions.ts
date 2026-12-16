"use server";

import { revalidatePath } from "next/cache";

import { isMonth } from "@/lib/month";
import { getMonthlyReview, type MonthlyReview } from "@/lib/monthly-review";
import { readingDay } from "@/lib/reading-day";
import { createClient } from "@/lib/supabase/server";

import { checkGoals, type GoalErrors } from "./goal-check";

export type SaveGoalsResult = { ok: true } | { error: string; fieldErrors?: GoalErrors };

// 목표(월 기록일·연간 완독)를 저장한다. 비운 칸은 목표 없음(null)으로 저장 (PRD F7)
// RLS가 내 프로필만 고치게 막는다
export async function saveGoals(monthlyText: string, yearlyText: string): Promise<SaveGoalsResult> {
  if (typeof monthlyText !== "string" || typeof yearlyText !== "string") {
    return { error: "입력값을 읽지 못했어요. 다시 시도해 주세요." };
  }
  // 브라우저에서 검사했어도 서버에서 한 번 더 확인한다
  const check = checkGoals(monthlyText, yearlyText);
  if (!check.ok) return { error: "입력한 값을 확인해 주세요.", fieldErrors: check.errors };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { data, error } = await supabase
    .from("profiles")
    .update({ monthly_record_goal: check.monthly, yearly_finish_goal: check.yearly })
    .eq("user_id", userId)
    .select("user_id");

  if (error) {
    console.error("목표 저장 실패", error);
    return { error: "목표를 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  // 바뀐 행이 없으면 프로필이 없는 것(가입 때 자동으로 만들어지므로 보통은 없음)
  if (data.length === 0) return { error: "프로필을 찾을 수 없어요. 다시 로그인해 주세요." };

  revalidatePath("/stats");
  revalidatePath("/");
  return { ok: true };
}

export type LoadMonthlyReviewResult = { review: MonthlyReview } | { error: string };

// 월간 회고 카드에서 ‹ › 로 다른 달을 볼 때 그 달 회고를 불러온다 (PRD F15). RLS로 내 기록만 읽는다
export async function loadMonthlyReview(month: string): Promise<LoadMonthlyReviewResult> {
  // 이번 달(새벽 4시 기준) 뒤의 달은 받지 않는다
  if (!isMonth(month) || month > readingDay().slice(0, 7)) {
    return { error: "회고를 불러오지 못했어요" };
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  try {
    return { review: await getMonthlyReview(month) };
  } catch {
    // 자세한 이유는 getMonthlyReview가 서버 기록에 남긴다
    return { error: "회고를 불러오지 못했어요" };
  }
}
