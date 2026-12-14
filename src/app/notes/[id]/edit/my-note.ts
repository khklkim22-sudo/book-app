import "server-only";

import { normalizeEmotions, type Emotion } from "@/lib/emotions";
import { createClient } from "@/lib/supabase/server";

import type { NoteBook } from "@/app/notes/new/note-books";
import type { BookStatus } from "@/app/library/my-books";

export type EditableNote = {
  id: string;
  quote: string | null;
  thought: string | null;
  page: number | null;
  emotions: Emotion[];
  book: NoteBook;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 고칠 기록 하나와 그 책. 없거나 남의 기록이면(RLS) null
export async function getEditableNote(id: string): Promise<EditableNote | null> {
  // 주소가 잘못된 모양이면 Supabase에 묻지 않고 '없음'
  if (!UUID.test(id)) return null;

  const supabase = await createClient();
  const { data: n, error } = await supabase
    .from("notes")
    .select("id, user_book_id, quote, thought, page, emotions")
    .eq("id", id)
    .maybeSingle();

  // 불러오기 실패는 error.tsx(오류 + 다시 시도)가 보여 준다
  if (error) {
    console.error("고칠 기록 불러오기 실패", error.message, error.code, error.details);
    throw new Error("기록을 불러오지 못했어요");
  }
  if (!n) return null;

  const { data: b, error: bookError } = await supabase
    .from("user_books")
    .select("id, title, authors, thumbnail_url, status")
    .eq("id", n.user_book_id)
    .maybeSingle();

  if (bookError) {
    console.error("고칠 기록의 책 불러오기 실패", bookError.message, bookError.code, bookError.details);
    throw new Error("기록을 불러오지 못했어요");
  }
  if (!b) return null;

  return {
    id: n.id,
    quote: n.quote,
    thought: n.thought,
    page: n.page,
    emotions: normalizeEmotions(n.emotions),
    book: {
      id: b.id,
      title: b.title,
      authors: b.authors ?? [],
      thumbnailUrl: b.thumbnail_url,
      status: b.status as BookStatus,
    },
  };
}
