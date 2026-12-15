import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";

import { ChatHeader, ChatHeaderSkeleton } from "./chat-header";

export const metadata: Metadata = { title: "AI 대화 · 독서 기록" };

// AI 대화(/chat) (PRD F9, UI.md 6장). 하단 탭은 'AI 대화'.
// 제목 줄·남은 횟수·밑줄·메모 수 + 말풍선 대화·입력 줄(chat-room.tsx)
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
