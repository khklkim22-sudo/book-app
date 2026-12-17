"use server";

import { redirect } from "next/navigation";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// 로그아웃: Supabase 로그인 쿠키를 지우고 로그인 화면으로 보낸다
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// 계정 삭제: 지금 로그인한 본인 계정만 지운다.
// 계정(auth.users)을 지우면 ON DELETE CASCADE로 그 사람의 profiles·user_books·notes가 함께 지워진다(PRD 5장).
export async function deleteAccount(): Promise<{ error: string } | undefined> {
  const supabase = await createClient();
  // 브라우저가 보낸 값이 아니라, 서버가 로그인 쿠키에서 직접 확인한 본인 id만 쓴다
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) throw error;
  } catch (e) {
    console.error("계정 삭제 실패", e);
    return { error: "계정을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  // 이 기기의 로그인 쿠키도 지운다(계정은 이미 없으므로 이 기기만 정리)
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}

// 기록 초기화(PRD F22): 계정은 두고 내 서재의 책을 모두 지운다.
// 책을 지우면 ON DELETE CASCADE로 그 책의 기록(notes)도 함께 지워진다 → 기록표·연속 기록·배지·회고도 처음부터.
// 목표·오늘의 AI 사용 횟수·따라 하기 상태(profiles, *_usage)는 그대로 둔다
export async function resetRecords(): Promise<{ error: string } | { ok: true }> {
  const supabase = await createClient();
  // 브라우저가 보낸 값이 아니라, 서버가 로그인 쿠키에서 직접 확인한 본인 id만 쓴다(RLS도 본인 행만 허용)
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { error } = await supabase.from("user_books").delete().eq("user_id", userId);
  if (error) {
    console.error("기록 초기화 실패", error.message, error.code, error.details);
    return { error: "초기화하지 못했어요. 다시 시도해 주세요." };
  }
  return { ok: true };
}
