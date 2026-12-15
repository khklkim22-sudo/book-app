import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";
import { BackTopBar } from "@/components/top-bar";

import { readNotesReturnHref } from "@/app/library/view";

import { BookDetail, BookDetailSkeleton } from "./book-detail";

export const metadata: Metadata = { title: "책 상세 · 독서 기록" };

// 책 상세(/books/[id]): "‹ 서재", 책 정보, 상태 배지(누르면 상태 변경), 진행 카드 (PRD F2, UI.md 6장)
export default function BookPage({ params, searchParams }: PageProps<"/books/[id]">) {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <Suspense fallback={<BackTopBar backHref="/library" backLabel="서재" />}>
        <BookBackBar searchParams={searchParams} />
      </Suspense>

      <Suspense fallback={<BookDetailSkeleton />}>
        <BookDetail params={params} />
      </Suspense>

      <BottomTab />
    </main>
  );
}

// "‹ 서재": 서재 '기록' 쪽에서 들어왔으면(?from=notes) 다시 '기록' 쪽으로. 고른 검색어·칩도 그대로
async function BookBackBar({ searchParams }: { searchParams: PageProps<"/books/[id]">["searchParams"] }) {
  const params = await searchParams;
  return <BackTopBar backHref={readNotesReturnHref(params) ?? "/library"} backLabel="서재" />;
}
