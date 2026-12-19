"use server";

import { AI_CHAT_DAILY_LIMIT, AI_CHAT_MAX_QUESTION } from "@/lib/ai-chat-limit";
import { askClaude, type ChatBookInfo, type ChatRecord, type ChatTurn } from "@/lib/ai-chat";
import { STATUSES } from "@/app/library/book-info";
import { getBookIntro } from "@/lib/kakao-books";
import { normalizeEmotions, type Emotion } from "@/lib/emotions";
import { readingDay } from "@/lib/reading-day";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const MAX_QUESTION = AI_CHAT_MAX_QUESTION;
// Claude에 보내는 기록 수: 최근 순 최대 300개 (PRD F9)
const MAX_RECORDS = 300;
// 앞 대화는 최근 것만 보낸다(질문·답 10쌍). 너무 길어지지 않게
const MAX_HISTORY = 20;
const MAX_TURN_TEXT = 4000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type EvidenceCard = {
  noteId: string;
  bookId: string;
  bookTitle: string;
  thumbnailUrl: string | null;
  page: number | null;
  recordDate: string;
  emotions: Emotion[];
  quote: string | null;
  thought: string | null;
};

export type AskResult =
  | { ok: true; answer: string; evidence: EvidenceCard[]; usedIntro: boolean; remaining?: number }
  // empty: 고른 책에 기록도 책 소개도 없음(PRD F23). 횟수는 줄지 않음
  | { ok: false; reason: "limit" | "failed" | "login" | "invalid" | "empty"; message: string; remaining?: number };

// AI 대화에 질문하기 (PRD F9). 질문·답은 저장하지 않는다. 앞 대화는 화면이 들고 있다가 함께 보낸다
// bookId를 주면 그 책 한 권의 기록·서재 정보로만 답한다(PRD F23). 없으면(전체 책) 내 기록 전체
export async function askAiChat(question: string, history: ChatTurn[], bookId?: string | null): Promise<AskResult> {
  const q = typeof question === "string" ? question.trim() : "";
  if (q === "" || q.length > MAX_QUESTION) {
    return { ok: false, reason: "invalid", message: `질문은 1~${MAX_QUESTION}자로 적어 주세요.` };
  }
  if (bookId != null && (typeof bookId !== "string" || !UUID.test(bookId))) {
    return { ok: false, reason: "invalid", message: "책을 찾지 못했어요. 다시 골라 주세요." };
  }
  const turns = cleanHistory(history);

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { ok: false, reason: "login", message: "로그인이 필요해요. 다시 로그인해 주세요." };

  // 고른 책의 서재 정보(RLS로 내 책만). 내 책이 아니거나 지워졌으면 없음 (PRD F23)
  let bookInfo: ChatBookInfo | undefined;
  let isbn: string | null = null;
  if (bookId) {
    const { data: book, error: bookError } = await supabase
      .from("user_books")
      .select(
        "isbn, title, authors, publisher, status, current_page, total_pages, started_at, finished_at, rating, one_line_review",
      )
      .eq("id", bookId)
      .maybeSingle();
    if (bookError) {
      console.error("AI 대화: 책 불러오기 실패", bookError.message, bookError.code);
      return { ok: false, reason: "failed", message: "기록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." };
    }
    if (!book) return { ok: false, reason: "invalid", message: "책을 찾지 못했어요. 다시 골라 주세요." };
    isbn = book.isbn;
    bookInfo = {
      title: book.title,
      authors: book.authors ?? [],
      publisher: book.publisher,
      status: STATUSES.find((s) => s.value === book.status)?.label ?? book.status,
      currentPage: book.current_page,
      totalPages: book.total_pages,
      startedAt: book.started_at,
      finishedAt: book.finished_at,
      rating: book.rating,
      oneLineReview: book.one_line_review,
      intro: null,
    };
  }

  // 내 기록(RLS로 내 것만). 최근 순 최대 300개. 책을 골랐으면 그 책의 기록만
  let notesQuery = supabase.from("notes").select("id, user_book_id, quote, thought, page, record_date, emotions");
  if (bookId) notesQuery = notesQuery.eq("user_book_id", bookId);
  // 카카오 책 소개는 기록과 함께 받는다(ISBN이 있는 책만. 실패하면 null, PRD F23)
  const [{ data: notes, error: notesError }, intro] = await Promise.all([
    notesQuery.order("record_date", { ascending: false }).order("created_at", { ascending: false }).limit(MAX_RECORDS),
    bookInfo && isbn ? getBookIntro(isbn) : Promise.resolve(null),
  ]);
  if (bookInfo) bookInfo.intro = intro;
  if (notesError) {
    console.error("AI 대화: 기록 불러오기 실패", notesError.message, notesError.code);
    return { ok: false, reason: "failed", message: "기록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  // 횟수를 올리기 전에 돌려준다. 고른 책은 기록이 없어도 책 소개가 있으면 책 소개로 답한다 (PRD F23)
  if (notes.length === 0 && !bookInfo) {
    return { ok: false, reason: "invalid", message: "기록이 쌓이면 AI와 이야기할 수 있어요." };
  }
  if (notes.length === 0 && !intro) {
    return { ok: false, reason: "empty", message: "이 책은 아직 이야기할 내용이 없어요." };
  }

  const bookIds = [...new Set(notes.map((n) => n.user_book_id))];
  const { data: books, error: booksError } =
    bookIds.length > 0
      ? await supabase.from("user_books").select("id, title, authors, thumbnail_url").in("id", bookIds)
      : { data: [], error: null };
  if (booksError) {
    console.error("AI 대화: 책 불러오기 실패", booksError.message, booksError.code);
    return { ok: false, reason: "failed", message: "기록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  const bookById = new Map(books.map((b) => [b.id, b]));

  // 오늘 횟수를 1 올린다. 이미 한도면 Claude를 부르지 않는다. Claude가 실패해도 1회로 센다(PRD F9)
  // (횟수 함수는 비밀 키로만 부를 수 있어서, 사용자가 직접 횟수를 바꿀 수 없다)
  const { data: allowed, error: usageError } = await createAdminClient().rpc("use_ai_chat", {
    p_user_id: userId,
    p_limit: AI_CHAT_DAILY_LIMIT,
  });
  if (usageError) {
    console.error("AI 대화 횟수 확인 실패", usageError.message, usageError.code);
    return { ok: false, reason: "failed", message: "잠시 후 다시 시도해 주세요." };
  }
  if (!allowed) {
    return {
      ok: false,
      reason: "limit",
      message: "오늘 질문을 모두 썼어요. 내일 새벽 4시에 다시 채워져요.",
      remaining: 0,
    };
  }

  const remaining = await getRemaining();

  // Claude에는 진짜 기록 id 대신 번호(1, 2, …)를 보낸다. 돌려받은 번호는 이 목록(내 기록)에서만 찾는다
  const records: ChatRecord[] = notes.map((n, i) => {
    const book = bookById.get(n.user_book_id);
    return {
      no: i + 1,
      bookTitle: book?.title ?? "",
      authors: book?.authors ?? [],
      page: n.page,
      recordDate: n.record_date,
      emotions: normalizeEmotions(n.emotions),
      quote: n.quote,
      thought: n.thought,
    };
  });

  const result = await askClaude(records, turns, q, bookInfo);
  if (!result.ok) {
    return {
      ok: false,
      reason: "failed",
      message: "AI가 잠시 답하지 못하고 있어요. 잠시 후 다시 시도해 주세요.",
      remaining,
    };
  }

  const evidence: EvidenceCard[] = result.evidenceNos.map((no) => {
    const n = notes[no - 1];
    const book = bookById.get(n.user_book_id);
    return {
      noteId: n.id,
      bookId: n.user_book_id,
      bookTitle: book?.title ?? "",
      thumbnailUrl: book?.thumbnail_url ?? null,
      page: n.page,
      recordDate: n.record_date,
      emotions: normalizeEmotions(n.emotions),
      quote: n.quote,
      thought: n.thought,
    };
  });

  return { ok: true, answer: result.answer, evidence, usedIntro: result.usedIntro, remaining };
}

// 오늘(새벽 4시 기준) 남은 횟수. 읽기 실패면 화면 숫자는 그대로 두도록 undefined
async function getRemaining(): Promise<number | undefined> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ai_chat_usage")
    .select("count")
    .eq("usage_date", readingDay())
    .maybeSingle();
  if (error) return undefined;
  return Math.max(0, AI_CHAT_DAILY_LIMIT - (data?.count ?? 0));
}

// 화면이 보낸 앞 대화를 정리: 모양이 맞는 것만, 최근 것만, 너무 긴 글은 자르기. 첫 줄은 사용자 질문이어야 한다
function cleanHistory(history: unknown): ChatTurn[] {
  if (!Array.isArray(history)) return [];
  const turns = history
    .filter(
      (t): t is ChatTurn =>
        !!t &&
        typeof t === "object" &&
        (t.role === "user" || t.role === "assistant") &&
        typeof t.text === "string" &&
        t.text.trim() !== "",
    )
    .map((t) => ({ role: t.role, text: t.text.slice(0, MAX_TURN_TEXT) }))
    .slice(-MAX_HISTORY);
  while (turns.length > 0 && turns[0].role !== "user") turns.shift();
  return turns;
}
