import { LoadingState, Skeleton } from "@/components/screen-states";
import { AI_CHAT_DAILY_LIMIT, AI_CHAT_MAX_QUESTION } from "@/lib/ai-chat-limit";
import { readingDay } from "@/lib/reading-day";
import { createClient } from "@/lib/supabase/server";
import type { PickerBook } from "@/components/book-picker-sheet";
import type { BookStatus } from "@/app/library/my-books";

import { ChatRoom, type BookCounts } from "./chat-room";

// 책 고르기 목록 순서 (PRD F23): 읽는 중 → 완독 → 중단 → 읽고 싶은. 같은 상태 안에서는 최근에 바뀐 책부터
const STATUS_ORDER: BookStatus[] = ["reading", "done", "stopped", "want"];
// Supabase는 한 번에 최대 1000줄까지 돌려주므로 나눠 받는다
const PAGE = 1000;

// AI 대화(/chat) (PRD F9·F23, UI.md 6장): 밑줄·메모 수, 오늘 남은 횟수, 책 고르기 목록과 책별 밑줄·메모 수를 불러와 대화 화면(ChatRoom)에 넘긴다.
// 남은 횟수는 질문할 때마다 바뀌므로 배지는 ChatRoom이 그린다
export async function ChatHeader({ searchParams }: { searchParams: PageProps<"/chat">["searchParams"] }) {
  const { q } = await searchParams;
  // 입력창에 채워 둘 질문(주소의 ?q=). 여러 개면 첫 번째만, 입력창 글자 수 제한에 맞춰 자른다
  const initialQuestion = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, AI_CHAT_MAX_QUESTION) ?? "";
  const supabase = await createClient();
  // 모두 내 기록만 센다(RLS). head: true = 내용은 받지 않고 개수만
  const [all, quotes, thoughts, usage, books, quoteBookIds, thoughtBookIds] = await Promise.all([
    supabase.from("notes").select("id", { count: "exact", head: true }),
    supabase.from("notes").select("id", { count: "exact", head: true }).not("quote", "is", null),
    supabase.from("notes").select("id", { count: "exact", head: true }).not("thought", "is", null),
    // 오늘(새벽 4시 기준) 질문한 횟수. 아직 안 물었으면 줄이 없다
    supabase.from("ai_chat_usage").select("count").eq("usage_date", readingDay()).maybeSingle(),
    // 책 고르기 목록(PRD F23): 서재의 모든 책
    supabase
      .from("user_books")
      .select("id, title, authors, thumbnail_url, status")
      .order("updated_at", { ascending: false }),
    // 책마다 밑줄·메모 수: 밑줄(또는 메모)이 있는 기록의 책 id만 받아 센다
    fetchBookIds("quote"),
    fetchBookIds("thought"),
  ]);

  const error = all.error ?? quotes.error ?? thoughts.error ?? usage.error ?? books.error;
  if (error) throw new Error(`AI 대화 화면 불러오기 실패: ${error.message}`);

  const pickerBooks: PickerBook[] = (books.data ?? [])
    .map((b) => ({
      id: b.id,
      title: b.title,
      authors: b.authors ?? [],
      thumbnailUrl: b.thumbnail_url,
      status: b.status as BookStatus,
    }))
    // sort는 같은 상태끼리 원래 순서(최근에 바뀐 책부터)를 지킨다
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));

  const counts: Record<string, BookCounts> = {};
  for (const id of quoteBookIds) (counts[id] ??= { quotes: 0, memos: 0 }).quotes++;
  for (const id of thoughtBookIds) (counts[id] ??= { quotes: 0, memos: 0 }).memos++;

  const noteCount = all.count ?? 0;
  const remaining = Math.max(0, AI_CHAT_DAILY_LIMIT - (usage.data?.count ?? 0));

  return (
    <ChatRoom
      quoteCount={quotes.count ?? 0}
      memoCount={thoughts.count ?? 0}
      hasNotes={noteCount > 0}
      initialRemaining={remaining}
      initialQuestion={initialQuestion}
      books={pickerBooks}
      bookCounts={counts}
    />
  );
}

// 밑줄(quote) 또는 메모(thought)가 있는 내 기록(RLS)의 책 id 목록. 1000줄씩 나눠 받는다
async function fetchBookIds(column: "quote" | "thought"): Promise<string[]> {
  const supabase = await createClient();
  const ids: string[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("notes")
      .select("user_book_id")
      .not(column, "is", null)
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`AI 대화 화면 불러오기 실패: ${error.message}`);
    ids.push(...data.map((n) => n.user_book_id));
    if (data.length < PAGE) return ids;
  }
}

// 화면 여는 중: 제목은 바로 보이고, 배지·숫자 줄·책 고르기 줄·안내 자리에 회색 자리표시
export function ChatHeaderSkeleton() {
  return (
    <LoadingState className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-title">내 기록과 대화</h1>
            <Skeleton className="h-7 w-24" />
          </div>
          <Skeleton className="h-5 w-56" />
        </div>
        {/* 책 고르기 줄 자리 (PRD F23) */}
        <Skeleton className="h-23 w-full" />
      </div>
      <Skeleton className="h-5 w-full" />
    </LoadingState>
  );
}
