// 홈 숫자 카드에 쓰는 값 (PRD F5)
import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

/** 올해(year, 예: "2026") 완독 날짜가 있는 책 수. 완독 후 다른 상태로 바꿔도 완독 날짜가 남아 있으면 센다 (PRD F5) */
export async function countFinishedThisYear(year: string): Promise<number> {
  const supabase = await createClient();
  // RLS로 내 책만 센다. head: true는 책 내용 없이 개수만 받아 온다
  const { count, error } = await supabase
    .from("user_books")
    .select("id", { count: "exact", head: true })
    .gte("finished_at", `${year}-01-01`)
    .lte("finished_at", `${year}-12-31`);

  if (error) {
    console.error("올해 완독 수 불러오기 실패", error.message, error.code, error.details);
    throw new Error("올해 완독 수를 불러오지 못했어요");
  }
  return count ?? 0;
}

export type ReadingBook = {
  id: string;
  title: string;
  authors: string[];
  thumbnailUrl: string | null;
  currentPage: number;
  totalPages: number | null;
  /** 이 책의 기록(notes) 수 */
  noteCount: number;
};

/** 홈 '읽는 중' 카드: 가장 최근에 바뀐(updated_at) 읽는 중 책 1권과 읽는 중 책 수 (PRD Q16). 없으면 book은 null */
export async function getReadingBook(): Promise<{ book: ReadingBook | null; readingCount: number }> {
  const supabase = await createClient();
  // RLS로 내 책만. count: "exact"로 읽는 중 책 수를 함께 받고, 책 내용은 1권만 받는다
  const { data, count, error } = await supabase
    .from("user_books")
    .select("id, title, authors, thumbnail_url, current_page, total_pages", { count: "exact" })
    .eq("status", "reading")
    .order("updated_at", { ascending: false })
    .limit(1);

  if (error) {
    console.error("읽는 중 책 불러오기 실패", error.message, error.code, error.details);
    throw new Error("읽는 중인 책을 불러오지 못했어요");
  }

  const b = data[0];
  if (!b) return { book: null, readingCount: 0 };

  const { count: noteCount, error: noteError } = await supabase
    .from("notes")
    .select("id", { count: "exact", head: true })
    .eq("user_book_id", b.id);

  if (noteError) {
    console.error("기록 수 불러오기 실패", noteError.message, noteError.code, noteError.details);
    throw new Error("기록 수를 불러오지 못했어요");
  }

  return {
    book: {
      id: b.id,
      title: b.title,
      authors: b.authors ?? [],
      thumbnailUrl: b.thumbnail_url,
      currentPage: b.current_page,
      totalPages: b.total_pages,
      noteCount: noteCount ?? 0,
    },
    readingCount: count ?? 1,
  };
}

export type FirstSteps = {
  /** ① 첫 책 담기: 서재에 책이 1권 이상 */
  hasBook: boolean;
  /** ② 첫 기록 남기기: 기록이 1개 이상 */
  hasNote: boolean;
  /** 첫 걸음 카드를 보여 줄지(둘 중 하나라도 아직이면) */
  show: boolean;
};

/**
 * 홈 '첫 걸음' 카드 (PRD F11): 단계는 저장하지 않고 책 수·기록 수로 판단한다.
 * 첫 걸음 카드·기록표·읽는 중 카드가 함께 쓰므로, 홈을 한 번 그리는 동안 한 번만 불러온다(cache)
 */
export const getFirstSteps = cache(async (): Promise<FirstSteps> => {
  const supabase = await createClient();
  // RLS로 내 것만. 1개만 있으면 되므로 개수 대신 1줄만 받아 본다
  const [books, notes] = await Promise.all([
    supabase.from("user_books").select("id").limit(1),
    supabase.from("notes").select("id").limit(1),
  ]);

  const error = books.error ?? notes.error;
  if (error) {
    console.error("첫 걸음 단계 불러오기 실패", error.message, error.code, error.details);
    throw new Error("홈을 불러오지 못했어요");
  }

  const hasBook = (books.data?.length ?? 0) > 0;
  const hasNote = (notes.data?.length ?? 0) > 0;
  return { hasBook, hasNote, show: !(hasBook && hasNote) };
});

/** 따라 하기(PRD F20)를 끝내거나 건너뛴 적이 있는지 (profiles.tour_done_at이 채워져 있으면 true) */
export async function getTourDone(): Promise<boolean> {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub ?? "";

  const { data, error } = await supabase.from("profiles").select("tour_done_at").eq("user_id", userId).maybeSingle();
  if (error) {
    console.error("따라 하기 기록 불러오기 실패", error.message, error.code, error.details);
    throw new Error("홈을 불러오지 못했어요");
  }
  return data?.tour_done_at != null;
}
