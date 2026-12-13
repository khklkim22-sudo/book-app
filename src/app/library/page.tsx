import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";
import { Skeleton } from "@/components/screen-states";

import { LibraryContent, LibraryContentSkeleton, TotalCount } from "./library-content";
import { SearchInput } from "./search/search-box";

export const metadata: Metadata = { title: "내 서재 · 독서 기록" };

// 서재(/library): 제목 "내 서재" + "총 N권", 검색창, 상태 칩 4개, 책 그리드(3열), 최근 완독 (PRD F2, UI.md 6장)
export default function LibraryPage() {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <div className="flex items-baseline justify-between">
        <h1 className="text-title">내 서재</h1>
        <Suspense fallback={<Skeleton className="h-4 w-12" />}>
          <TotalCount />
        </Suspense>
      </div>

      {/* 검색어를 입력하고 Enter → /library/search?q=검색어 */}
      <Form action="/library/search" role="search" className="-mt-2">
        <SearchInput />
      </Form>

      <Suspense fallback={<LibraryContentSkeleton />}>
        <LibraryContent />
      </Suspense>

      <BottomTab />
    </main>
  );
}
