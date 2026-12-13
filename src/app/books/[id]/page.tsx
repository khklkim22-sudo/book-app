import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";
import { BackTopBar } from "@/components/top-bar";

import { BookDetail, BookDetailSkeleton } from "./book-detail";

export const metadata: Metadata = { title: "책 상세 · 독서 기록" };

// 책 상세(/books/[id]): "‹ 서재", 책 정보, 상태 배지(누르면 상태 변경), 진행 카드 (PRD F2, UI.md 6장)
export default function BookPage({ params }: PageProps<"/books/[id]">) {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <BackTopBar backHref="/library" backLabel="서재" />

      <Suspense fallback={<BookDetailSkeleton />}>
        <BookDetail params={params} />
      </Suspense>

      <BottomTab />
    </main>
  );
}
