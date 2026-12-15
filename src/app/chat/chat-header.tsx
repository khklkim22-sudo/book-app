import Link from "next/link";
import { cn } from "cn";

import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";
import { AI_CHAT_DAILY_LIMIT } from "@/lib/ai-chat-limit";
import { readingDay } from "@/lib/reading-day";
import { createClient } from "@/lib/supabase/server";

// AI 대화(/chat) 위쪽 (PRD F9, UI.md 6장): 제목 줄 + 오늘 남은 횟수 배지 + 밑줄·메모 수.
// 기록이 하나도 없으면 빈 화면, 있으면 대화 시작 전 안내
export async function ChatHeader() {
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
    <>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-title">내 기록과 대화</h1>
          {/* 0회여도 경고색을 쓰지 않는다 */}
          <span
            className={cn(
              "shrink-0 rounded-lg px-2 py-1 text-sub",
              remaining > 0 ? "bg-accent-bg text-accent-text" : "bg-track text-text-sub",
            )}
          >
            오늘 {remaining}회 남음
          </span>
        </div>
        <p className="text-sub text-text-sub">
          밑줄 {quotes.count ?? 0}개 · 메모 {thoughts.count ?? 0}개에서 찾아 답해요
        </p>
      </div>

      {noteCount === 0 ? (
        <EmptyState
          title="기록이 쌓이면 AI와 이야기할 수 있어요"
          description="밑줄이나 메모를 남기면 그 기록에서 찾아 답해요."
          action={
            <Link href="/notes/new" className={buttonVariants({ variant: "primary" })}>
              기록 추가
            </Link>
          }
        />
      ) : (
        <p className="text-body text-text-sub">내 기록에서 찾아 답해 드려요. 궁금한 걸 물어보세요.</p>
      )}
    </>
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
