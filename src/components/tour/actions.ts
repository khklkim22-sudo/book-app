"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export type FinishTourResult = { ok: true } | { error: string };

// 따라 하기를 끝냈거나 건너뛴 시각을 저장한다 (PRD F20). 그 뒤로는 홈에서 자동으로 시작하지 않는다.
// RLS가 내 프로필만 고치게 막는다
export async function finishTour(): Promise<FinishTourResult> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { data, error } = await supabase
    .from("profiles")
    .update({ tour_done_at: new Date().toISOString() })
    .eq("user_id", userId)
    .select("user_id");

  if (error || data.length === 0) {
    if (error) console.error("따라 하기 끝 저장 실패", error);
    return { error: "잠시 후 다시 시도해 주세요" };
  }

  revalidatePath("/");
  return { ok: true };
}
