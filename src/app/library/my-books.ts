import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

export type BookStatus = "want" | "reading" | "done" | "stopped";

export type MyBook = {
  id: string;
  title: string;
  authors: string[];
  thumbnailUrl: string | null;
  status: BookStatus;
  currentPage: number;
  totalPages: number | null;
  finishedAt: string | null;
  rating: number | null;
};

// 서재 목록의 책: 그 책의 기록 수(밑줄·메모 모두)를 함께 가진다 (PRD F13)
export type ShelfBook = MyBook & {
  noteCount: number;
};

export type MyBookDetail = MyBook & {
  publisher: string | null;
  startedAt: string | null;
  oneLineReview: string | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 책 상세에 쓸 책 한 권. 없거나 남의 책이면(RLS) null
export const getMyBook = cache(async (id: string): Promise<MyBookDetail | null> => {
  // 주소가 잘못된 모양이면 Supabase에 묻지 않고 '없음'
  if (!UUID.test(id)) return null;

  const supabase = await createClient();
  const { data: b, error } = await supabase
    .from("user_books")
    .select("id, title, authors, publisher, thumbnail_url, status, current_page, total_pages, started_at, finished_at, rating, one_line_review")
    .eq("id", id)
    .maybeSingle();

  // 불러오기 실패는 error.tsx(오류 + 다시 시도)가 보여 준다
  if (error) {
    console.error("책 불러오기 실패", error.message, error.code, error.details);
    throw new Error("책을 불러오지 못했어요");
  }
  if (!b) return null;

  return {
    id: b.id,
    title: b.title,
    authors: b.authors ?? [],
    publisher: b.publisher,
    thumbnailUrl: b.thumbnail_url,
    status: b.status as BookStatus,
    currentPage: b.current_page,
    totalPages: b.total_pages,
    startedAt: b.started_at,
    finishedAt: b.finished_at,
    rating: b.rating,
    oneLineReview: b.one_line_review,
  };
});

// 내 서재의 책 전체(RLS로 내 책만 온다). 최근에 담은 책부터. 책마다 기록 수도 함께 센다(notes(count))
// cache: 한 번 화면을 그리는 동안 여러 곳에서 불러도 Supabase에는 한 번만 묻는다
export const getMyBooks = cache(async (): Promise<ShelfBook[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_books")
    .select("id, title, authors, thumbnail_url, status, current_page, total_pages, finished_at, rating, notes(count)")
    .order("created_at", { ascending: false });

  // 불러오기 실패는 error.tsx(오류 + 다시 시도)가 보여 준다
  if (error) {
    console.error("서재 불러오기 실패", error.message, error.code, error.details);
    throw new Error("서재를 불러오지 못했어요");
  }

  return data.map((b) => ({
    id: b.id,
    title: b.title,
    authors: b.authors ?? [],
    thumbnailUrl: b.thumbnail_url,
    status: b.status as BookStatus,
    currentPage: b.current_page,
    totalPages: b.total_pages,
    finishedAt: b.finished_at,
    rating: b.rating,
    noteCount: b.notes[0]?.count ?? 0,
  }));
});
