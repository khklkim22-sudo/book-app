import "server-only";

import { cache } from "react";

import type { NoteCardData } from "@/components/note-card";
import { normalizeEmotions, type Emotion } from "@/lib/emotions";
import { createClient } from "@/lib/supabase/server";

import { getMyBooks } from "./my-books";

export type MyNote = NoteCardData & {
  createdAt: string;
  book: { id: string; title: string };
};

// 내 모든 기록(RLS로 내 기록만). 기록 날짜(새벽 4시 기준) 최신순, 같은 날이면 나중에 쓴 기록부터 (PRD F4 날짜순 목록)
// 책 제목은 서재 목록(getMyBooks, 한 번 화면을 그리는 동안 한 번만 불러옴)에서 찾아 붙인다
export const getMyNotes = cache(async (): Promise<MyNote[]> => {
  const supabase = await createClient();
  const [{ data, error }, books] = await Promise.all([
    supabase
      .from("notes")
      .select("id, user_book_id, quote, thought, page, record_date, created_at, emotions")
      .order("record_date", { ascending: false })
      .order("created_at", { ascending: false }),
    getMyBooks(),
  ]);

  // 불러오기 실패는 error.tsx(오류 + 다시 시도)가 보여 준다
  if (error) {
    console.error("기록 목록 불러오기 실패", error.message, error.code, error.details);
    throw new Error("기록을 불러오지 못했어요");
  }

  const titles = new Map(books.map((b) => [b.id, b.title]));
  return data.map((n) => ({
    id: n.id,
    quote: n.quote,
    thought: n.thought,
    page: n.page,
    recordDate: n.record_date,
    emotions: normalizeEmotions(n.emotions),
    createdAt: n.created_at,
    book: { id: n.user_book_id, title: titles.get(n.user_book_id) ?? "" },
  }));
});

// 키워드 검색: 밑줄 문장이나 내 생각에 검색어가 그대로 들어간 기록만 (영문은 대소문자 무시).
// 1차는 글자 그대로 일치만, 의미 검색은 2단계 (PRD F4). 이미 불러온 전체 기록에서 고른다
export function filterNotes(notes: MyNote[], query: string): MyNote[] {
  const q = query.toLowerCase();
  return notes.filter(
    (n) => (n.quote ?? "").toLowerCase().includes(q) || (n.thought ?? "").toLowerCase().includes(q)
  );
}

// 감정 칩 걸러보기: 그 칩이 붙은 기록만 (PRD F6). 이미 불러온 전체 기록에서 고른다
export function filterNotesByChip(notes: MyNote[], chip: Emotion): MyNote[] {
  return notes.filter((n) => n.emotions.includes(chip));
}
