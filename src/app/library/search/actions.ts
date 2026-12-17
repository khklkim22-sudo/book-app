"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import type { BookSearchResult } from "@/lib/kakao-books";

// bookId: 담은(또는 이미 있던) 내 서재 책 id. 따라 하기(PRD F20)가 기록 추가에서 그 책을 골라 두려고 쓴다.
// 이미 있던 책의 id를 찾지 못하면 null
export type AddBookResult = { status: "added" | "exists"; bookId: string | null } | { error: string };

// 검색 결과에서 고른 책을 내 서재(user_books)에 담는다.
// 상태는 '읽는 중', 시작일은 오늘(새벽 4시 기준) — 둘 다 테이블 기본값 (PRD Q5)
// user_id도 테이블 기본값(로그인한 사람)이고, RLS가 본인 것만 넣게 막는다
export async function addBookToLibrary(book: BookSearchResult): Promise<AddBookResult> {
  // 브라우저에서 온 값이라 모양을 한 번 더 확인한다
  const title = typeof book?.title === "string" ? book.title.trim() : "";
  if (!title || title.length > 500) return { error: "책 정보가 올바르지 않아요. 다시 검색해 주세요." };
  const isbn = typeof book.isbn === "string" && /^(\d{9}[\dX]|\d{13})$/.test(book.isbn) ? book.isbn : null;
  const authors = Array.isArray(book.authors)
    ? book.authors.filter((a): a is string => typeof a === "string" && a.trim() !== "").slice(0, 20)
    : [];
  const publisher = typeof book.publisher === "string" && book.publisher.trim() ? book.publisher.trim() : null;
  const thumbnailUrl =
    typeof book.thumbnailUrl === "string" && book.thumbnailUrl.startsWith("https://") ? book.thumbnailUrl : null;

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  // ISBN이 없는 책은 DB가 중복을 막지 못하므로, 제목+출판사가 같은 책이 있는지 직접 확인한다
  if (!isbn) {
    let query = supabase.from("user_books").select("id").is("isbn", null).eq("title", title);
    query = publisher ? query.eq("publisher", publisher) : query.is("publisher", null);
    const { data: same, error } = await query.limit(1);
    if (error) {
      console.error("서재 중복 확인 실패", error);
      return { error: "서재에 담지 못했어요. 잠시 후 다시 시도해 주세요." };
    }
    if (same.length > 0) return { status: "exists", bookId: same[0].id };
  }

  const { data, error } = await supabase
    .from("user_books")
    .insert({
      isbn,
      title,
      authors,
      publisher,
      thumbnail_url: thumbnailUrl,
    })
    .select("id")
    .single();

  if (error) {
    // 23505 = 같은 ISBN이 이미 서재에 있음(unique (user_id, isbn))
    if (error.code === "23505") {
      const { data: existing } = await supabase.from("user_books").select("id").eq("isbn", isbn!).maybeSingle();
      return { status: "exists", bookId: existing?.id ?? null };
    }
    console.error("서재 담기 실패", error);
    return { error: "서재에 담지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  revalidatePath("/library");
  return { status: "added", bookId: data.id };
}
