import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";

import { ChatHeader, ChatHeaderSkeleton } from "./chat-header";

export const metadata: Metadata = { title: "AI 대화 · 독서 기록" };

// AI 대화(/chat) (PRD F9, UI.md 6장). 하단 탭은 'AI 대화'.
// 지금은 화면 틀(제목 줄·남은 횟수·밑줄·메모 수·안내)만. 말풍선·입력 줄은 다음 단계
export default function ChatPage() {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <Suspense fallback={<ChatHeaderSkeleton />}>
        <ChatHeader />
      </Suspense>

      <BottomTab />
    </main>
  );
}
