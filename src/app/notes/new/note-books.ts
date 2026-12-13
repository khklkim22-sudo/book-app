import "server-only";

import { createClient } from "@/lib/supabase/server";

import type { BookStatus } from "@/app/library/my-books";

export type NoteBook = {
  id: string;
  title: string;
  authors: string[];
  thumbnailUrl: string | null;
  status: BookStatus;
};

// 기록 추가 화면의 책 고르기 목록: 모든 상태의 책, '읽는 중'이 맨 위 (PRD Q10, DECISIONS.md 2026-12-13)
// 같은 상태 안에서는 최근에 바뀐 책(읽은 페이지 기록·상태 변경 등)부터
export async function getNoteBooks(): Promise<NoteBook[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_books")
    .select("id, title, authors, thumbnail_url, status")
    .order("updated_at", { ascending: false });

  // 불러오기 실패는 error.tsx(오류 + 다시 시도)가 보여 준다
  if (error) {
    console.error("기록 추가: 책 목록 불러오기 실패", error.message, error.code, error.details);
    throw new Error("책 목록을 불러오지 못했어요");
  }

  const books = data.map((b) => ({
    id: b.id,
    title: b.title,
    authors: b.authors ?? [],
    thumbnailUrl: b.thumbnail_url,
    status: b.status as BookStatus,
  }));
  // '읽는 중'을 앞으로. 나머지 순서(최근에 바뀐 책부터)는 그대로 둔다
  return [...books.filter((b) => b.status === "reading"), ...books.filter((b) => b.status !== "reading")];
}
