import { LoadingState, Skeleton } from "@/components/screen-states";
import { AI_CHAT_DAILY_LIMIT, AI_CHAT_MAX_QUESTION } from "@/lib/ai-chat-limit";
import { readingDay } from "@/lib/reading-day";
import { createClient } from "@/lib/supabase/server";

import { ChatRoom } from "./chat-room";

// AI 대화(/chat) (PRD F9, UI.md 6장): 밑줄·메모 수와 오늘 남은 횟수를 불러와 대화 화면(ChatRoom)에 넘긴다.
// 남은 횟수는 질문할 때마다 바뀌므로 배지는 ChatRoom이 그린다
export async function ChatHeader({ searchParams }: { searchParams: PageProps<"/chat">["searchParams"] }) {
  const { q } = await searchParams;
  // 입력창에 채워 둘 질문(주소의 ?q=). 여러 개면 첫 번째만, 입력창 글자 수 제한에 맞춰 자른다
  const initialQuestion = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, AI_CHAT_MAX_QUESTION) ?? "";
  const supabase = await createClient();
  // 모두 내 기록만 센다(RLS). head: true = 내용은 받지 않고 개수만
  const [all, quotes, thoughts, usage] = await Promise.all([
    supabase.from("notes").select("id", { count: "exact", head: true }),
    supabase.from("notes").select("id", { count: "exact", head: true }).not("quote", "is", null),
    supabase.from("notes").select("id", { count: "exact", head: true }).not("thought", "is", null),
    // 오늘(새벽 4시 기준) 질문한 횟수. 아직 안 물었으면 줄이 없다
    supabase.from("ai_chat_usage").select("count").eq("usage_date", readingDay()).maybeSingle(),
  ]);

  const error = all.error ?? quotes.error ?? thoughts.error ?? usage.error;
  if (error) throw new Error(`AI 대화 화면 불러오기 실패: ${error.message}`);

  const noteCount = all.count ?? 0;
  const remaining = Math.max(0, AI_CHAT_DAILY_LIMIT - (usage.data?.count ?? 0));

  return (
    <ChatRoom
      quoteCount={quotes.count ?? 0}
      memoCount={thoughts.count ?? 0}
      hasNotes={noteCount > 0}
      initialRemaining={remaining}
      initialQuestion={initialQuestion}
    />
  );
}

// 화면 여는 중: 제목은 바로 보이고, 배지·숫자 줄·안내 자리에 회색 자리표시
export function ChatHeaderSkeleton() {
  return (
    <LoadingState className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-title">내 기록과 대화</h1>
          <Skeleton className="h-7 w-24" />
        </div>
        <Skeleton className="h-5 w-56" />
      </div>
      <Skeleton className="h-5 w-full" />
    </LoadingState>
  );
}
