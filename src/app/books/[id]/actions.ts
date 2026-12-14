"use server";

import { revalidatePath } from "next/cache";

import { readingDay } from "@/lib/reading-day";
import { createClient } from "@/lib/supabase/server";

import type { BookStatus } from "@/app/library/my-books";

import { checkFinish, type FinishErrors } from "./finish";
import { checkPages, type PagesErrors } from "./pages";

export type ChangeStatusResult = { ok: true } | { error: string };

// 책 상세에서 바꿀 수 있는 상태. '완독'은 별점·한줄평과 함께 '완독 처리'에서 바꾼다
const CHANGEABLE: BookStatus[] = ["want", "reading", "stopped"];

// 내 책의 상태를 바꾼다. RLS가 남의 책은 바꾸지 못하게 막는다
// '중단'으로 바꾸면 중단 날짜(stopped_at) = 오늘(새벽 4시 기준). 이미 중단인 책이면 날짜 그대로.
// 다른 상태로 바꿔도 중단 날짜는 지우지 않는다(완독 날짜와 같은 규칙, PRD F2)
export async function changeBookStatus(bookId: string, status: BookStatus): Promise<ChangeStatusResult> {
  // 브라우저에서 온 값이라 한 번 더 확인한다
  if (typeof bookId !== "string" || !CHANGEABLE.includes(status)) {
    return { error: "바꿀 수 없는 상태예요. 다시 시도해 주세요." };
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  // 중단으로 바꿀 때만: 이미 중단인지 알아야 해서 먼저 읽는다(RLS로 내 책만)
  let stoppedAt: string | undefined;
  if (status === "stopped") {
    const { data: book, error: readError } = await supabase
      .from("user_books")
      .select("status")
      .eq("id", bookId)
      .maybeSingle();
    if (readError) {
      console.error("상태 변경 전 책 읽기 실패", readError);
      return { error: "상태를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요." };
    }
    if (!book) return { error: "책을 찾을 수 없어요. 서재에서 다시 열어 주세요." };
    if (book.status !== "stopped") stoppedAt = readingDay();
  }

  const { data, error } = await supabase
    .from("user_books")
    .update(stoppedAt ? { status, stopped_at: stoppedAt } : { status })
    .eq("id", bookId)
    .select("id");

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

export type FinishBookResult = { ok: true } | { error: string; fieldErrors?: FinishErrors };

// 완독 처리: 상태 '완독' + 별점·한줄평 + 완독 날짜(오늘, 새벽 4시 기준) (PRD Q7)
// 전체 쪽수를 알면 읽은 페이지를 전체 쪽수로 채운다. 이미 완독한 책이면 별점·한줄평만 고치고 완독 날짜는 그대로
export async function finishBook(bookId: string, rating: number | null, review: string): Promise<FinishBookResult> {
  if (typeof bookId !== "string" || (rating !== null && typeof rating !== "number") || typeof review !== "string") {
    return { error: "입력값을 읽지 못했어요. 다시 시도해 주세요." };
  }
  const check = checkFinish(rating, review);
  if (!check.ok) return { error: "입력한 값을 확인해 주세요.", fieldErrors: check.errors };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  // 전체 쪽수·지금 상태를 알아야 해서 먼저 읽는다(RLS로 내 책만)
  const { data: book, error: readError } = await supabase
    .from("user_books")
    .select("status, total_pages, finished_at")
    .eq("id", bookId)
    .maybeSingle();
  if (readError) {
    console.error("완독 처리: 책 읽기 실패", readError);
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  if (!book) return { error: "책을 찾을 수 없어요. 서재에서 다시 열어 주세요." };

  const alreadyDone = book.status === "done" && book.finished_at;
  const { data, error } = await supabase
    .from("user_books")
    .update({
      status: "done",
      rating: check.rating,
      one_line_review: check.review,
      finished_at: alreadyDone ? book.finished_at : readingDay(),
      ...(book.total_pages ? { current_page: book.total_pages } : {}),
    })
    .eq("id", bookId)
    .select("id");

  if (error) {
    console.error("완독 처리 실패", error);
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  if (data.length === 0) return { error: "책을 찾을 수 없어요. 서재에서 다시 열어 주세요." };

  revalidatePath("/library");
  revalidatePath(`/books/${bookId}`);
  return { ok: true };
}

export type DeleteBookResult = { ok: true } | { error: string };

// 내 서재에서 책을 지운다. RLS가 남의 책은 지우지 못하게 막는다
// 그 책의 기록(notes)은 notes.user_book_id의 ON DELETE CASCADE로 함께 지워진다(PRD 데이터 규칙, notes 테이블을 만들 때 설정)
export async function deleteBook(bookId: string): Promise<DeleteBookResult> {
  if (typeof bookId !== "string") return { error: "책을 찾을 수 없어요. 서재에서 다시 열어 주세요." };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { data, error } = await supabase.from("user_books").delete().eq("id", bookId).select("id");

  if (error) {
    console.error("책 삭제 실패", error);
    return { error: "삭제하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  // 지운 책이 없으면: 이미 지운 책이거나 내 책이 아님
  if (data.length === 0) return { error: "책을 찾을 수 없어요. 서재에서 다시 열어 주세요." };

  revalidatePath("/library");
  revalidatePath(`/books/${bookId}`);
  return { ok: true };
}
