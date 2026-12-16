// 월간 회고 카드(PRD F15)의 한 달 숫자를 계산한다. 열 때마다 계산하고 따로 저장하지 않는다
import "server-only";

import { EMOTIONS, normalizeEmotions, type Emotion } from "@/lib/emotions";
import { createClient } from "@/lib/supabase/server";

export type MonthlyReview = {
  /** "2026-12" */
  month: string;
  /** 그 달에 기록한 날 수(기록 날짜 기준). 달력 아래 "12월 기록한 날 N일"과 같은 숫자 */
  recordedDays: number;
  /** 그 달 기록 수 */
  noteCount: number;
  /** 그 달 완독한 책(지금 '완독' 상태, 완독 날짜가 그 달). 최근 완독 먼저 */
  finishedBooks: { id: string; title: string; thumbnailUrl: string | null }[];
  /** 그 달 기록이 가장 많은 책. 같으면 그 달에 가장 늦게 기록한 책. 기록이 없으면 null */
  topBook: { id: string; title: string; noteCount: number } | null;
  /** 그 달 기록에 많이 붙인 감정 칩 2개까지. 같으면 칩 순서(공감 → 의문 → 적용해볼 것 → 다시 읽기) */
  topEmotions: { key: Emotion; count: number }[];
};

/** "2026-12" → ["2026-12-01", "2026-12-31"]. 시간대 영향을 받지 않도록 UTC로만 계산한다 */
export function monthRange(month: string): [string, string] {
  const [year, m] = month.split("-").map(Number);
  // Date.UTC(year, m, 0) = 다음 달 0일 = 이번 달 마지막 날
  const last = new Date(Date.UTC(year, m, 0)).toISOString().slice(0, 10);
  return [`${month}-01`, last];
}

type NoteRow = { user_book_id: string; record_date: string; emotions: string[] | null };

/** 한 달("YYYY-MM") 회고. RLS로 내 책·기록만 읽는다 */
export async function getMonthlyReview(month: string): Promise<MonthlyReview> {
  const [from, to] = monthRange(month);
  const supabase = await createClient();

  const [notesResult, finishedResult] = await Promise.all([
    supabase.from("notes").select("user_book_id, record_date, emotions").gte("record_date", from).lte("record_date", to),
    supabase
      .from("user_books")
      .select("id, title, thumbnail_url")
      .eq("status", "done")
      .gte("finished_at", from)
      .lte("finished_at", to)
      .order("finished_at", { ascending: false })
      .order("updated_at", { ascending: false }),
  ]);

  if (notesResult.error || finishedResult.error) {
    const error = notesResult.error ?? finishedResult.error;
    console.error("월간 회고 불러오기 실패", error?.message, error?.code, error?.details);
    throw new Error("월간 회고를 불러오지 못했어요");
  }

  const notes = notesResult.data as NoteRow[];

  // 책별 기록 수와 그 책의 그 달 마지막 기록 날짜
  const perBook = new Map<string, { count: number; lastDate: string }>();
  const emotionCounts = new Map<Emotion, number>();
  const days = new Set<string>();
  for (const note of notes) {
    days.add(note.record_date);
    const book = perBook.get(note.user_book_id) ?? { count: 0, lastDate: "" };
    book.count += 1;
    if (note.record_date > book.lastDate) book.lastDate = note.record_date;
    perBook.set(note.user_book_id, book);
    for (const key of normalizeEmotions(note.emotions)) {
      emotionCounts.set(key, (emotionCounts.get(key) ?? 0) + 1);
    }
  }

  let topBookId: string | null = null;
  let top = { count: 0, lastDate: "" };
  for (const [id, book] of perBook) {
    if (book.count > top.count || (book.count === top.count && book.lastDate > top.lastDate)) {
      topBookId = id;
      top = book;
    }
  }

  let topBook: MonthlyReview["topBook"] = null;
  if (topBookId) {
    const { data, error } = await supabase.from("user_books").select("id, title").eq("id", topBookId).single();
    if (error) {
      console.error("많이 기록한 책 불러오기 실패", error.message, error.code, error.details);
      throw new Error("월간 회고를 불러오지 못했어요");
    }
    topBook = { id: data.id, title: data.title, noteCount: top.count };
  }

  // EMOTIONS 순서대로 넣은 뒤 수가 많은 순으로 정렬(sort는 같은 값의 순서를 유지한다)
  const topEmotions = EMOTIONS.map((e) => ({ key: e.key as Emotion, count: emotionCounts.get(e.key) ?? 0 }))
    .filter((e) => e.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 2);

  return {
    month,
    recordedDays: days.size,
    noteCount: notes.length,
    finishedBooks: finishedResult.data.map((b) => ({ id: b.id, title: b.title, thumbnailUrl: b.thumbnail_url })),
    topBook,
    topEmotions,
  };
}
