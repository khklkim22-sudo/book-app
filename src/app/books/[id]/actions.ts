"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import type { BookStatus } from "@/app/library/my-books";

import { checkPages, type PagesErrors } from "./pages";

export type ChangeStatusResult = { ok: true } | { error: string };

// 책 상세에서 바꿀 수 있는 상태. '완독'은 별점·한줄평과 함께 '완독 처리'에서 바꾼다
const CHANGEABLE: BookStatus[] = ["want", "reading", "stopped"];

// 내 책의 상태를 바꾼다. RLS가 남의 책은 바꾸지 못하게 막는다
export async function changeBookStatus(bookId: string, status: BookStatus): Promise<ChangeStatusResult> {
  // 브라우저에서 온 값이라 한 번 더 확인한다
  if (typeof bookId !== "string" || !CHANGEABLE.includes(status)) {
    return { error: "바꿀 수 없는 상태예요. 다시 시도해 주세요." };
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { data, error } = await supabase.from("user_books").update({ status }).eq("id", bookId).select("id");

  if (error) {
    console.error("상태 변경 실패", error);
    return { error: "상태를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  // 바뀐 책이 없으면: 이미 지운 책이거나 내 책이 아님
  if (data.length === 0) return { error: "책을 찾을 수 없어요. 서재에서 다시 열어 주세요." };

  revalidatePath("/library");
  revalidatePath(`/books/${bookId}`);
  return { ok: true };
}

export type RecordPagesResult = { ok: true } | { error: string; fieldErrors?: PagesErrors };

// 읽은 페이지(와 전체 쪽수)를 저장한다. 상태는 바꾸지 않는다(완독은 '완독 처리'에서)
export async function recordPages(
  bookId: string,
  currentText: string,
  totalText: string
): Promise<RecordPagesResult> {
  if (typeof bookId !== "string" || typeof currentText !== "string" || typeof totalText !== "string") {
    return { error: "입력값을 읽지 못했어요. 다시 시도해 주세요." };
  }
  // 브라우저에서 검사했어도 서버에서 한 번 더 확인한다
  const check = checkPages(currentText, totalText);
  if (!check.ok) return { error: "입력한 값을 확인해 주세요.", fieldErrors: check.errors };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { data, error } = await supabase
    .from("user_books")
    .update({ current_page: check.currentPage, total_pages: check.totalPages })
    .eq("id", bookId)
    .select("id");

  if (error) {
    console.error("읽은 페이지 저장 실패", error);
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  if (data.length === 0) return { error: "책을 찾을 수 없어요. 서재에서 다시 열어 주세요." };

  revalidatePath("/library");
  revalidatePath(`/books/${bookId}`);
  return { ok: true };
}
