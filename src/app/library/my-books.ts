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
};

// 내 서재의 책 전체(RLS로 내 책만 온다). 최근에 담은 책부터.
// cache: 한 번 화면을 그리는 동안 여러 곳에서 불러도 Supabase에는 한 번만 묻는다
export const getMyBooks = cache(async (): Promise<MyBook[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_books")
    .select("id, title, authors, thumbnail_url, status, current_page, total_pages, finished_at")
    .order("created_at", { ascending: false });

  // 불러오기 실패는 error.tsx(오류 + 다시 시도)가 보여 준다
  if (error) {
    console.error("서재 불러오기 실패", error);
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
  }));
});
