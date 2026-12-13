import "server-only";

import type { NoteCardData } from "@/components/note-card";
import { createClient } from "@/lib/supabase/server";

// 책 한 권의 기록(RLS로 내 기록만). 최근에 남긴 기록부터
// 페이지순·최신순 바꾸기는 F4 '책 상세의 기록 목록' 단계에서 붙인다
export async function getBookNotes(bookId: string): Promise<NoteCardData[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notes")
    .select("id, quote, thought, page, record_date")
    .eq("user_book_id", bookId)
    .order("created_at", { ascending: false });

  // 불러오기 실패는 error.tsx(오류 + 다시 시도)가 보여 준다
  if (error) {
    console.error("기록 불러오기 실패", error.message, error.code, error.details);
    throw new Error("기록을 불러오지 못했어요");
  }

  return data.map((n) => ({
    id: n.id,
    quote: n.quote,
    thought: n.thought,
    page: n.page,
    recordDate: n.record_date,
  }));
}
