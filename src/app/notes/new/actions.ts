"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import { checkNote, type NoteErrors } from "./check-note";

export type CreateNoteResult = { ok: true } | { error: string; fieldErrors?: NoteErrors };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 기록을 저장한다 (PRD F3). source: 직접 입력(manual) / 사진에서 고른 문장(photo)
// - 누구의 기록인지(user_id)와 기록 날짜(새벽 4시 기준)는 데이터베이스가 기본값으로 채운다
// - 남의 책을 고르면 데이터베이스 연결 규칙(user_book_id + user_id)이 막는다
export async function createNote(
  bookId: string,
  quoteText: string,
  thoughtText: string,
  pageText: string,
  source: "manual" | "photo" = "manual"
): Promise<CreateNoteResult> {
  if (
    (source !== "manual" && source !== "photo") ||
    typeof bookId !== "string" ||
    typeof quoteText !== "string" ||
    typeof thoughtText !== "string" ||
    typeof pageText !== "string"
  ) {
    return { error: "입력값을 읽지 못했어요. 다시 시도해 주세요." };
  }
  if (!UUID.test(bookId)) return { error: "기록할 책을 골라 주세요." };

  // 브라우저에서 검사했어도 서버에서 한 번 더 확인한다
  const check = checkNote(quoteText, thoughtText, pageText);
  if (!check.ok) return { error: "입력한 값을 확인해 주세요.", fieldErrors: check.errors };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { error } = await supabase.from("notes").insert({
    user_book_id: bookId,
    quote: check.quote,
    thought: check.thought,
    page: check.page,
    source,
  });

  if (error) {
    // 23503: 연결된 책이 없음(지운 책이거나 내 책이 아님)
    if (error.code === "23503") return { error: "책을 찾을 수 없어요. 서재에서 다시 골라 주세요." };
    console.error("기록 저장 실패", error.message, error.code, error.details);
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  revalidatePath(`/books/${bookId}`);
  return { ok: true };
}
