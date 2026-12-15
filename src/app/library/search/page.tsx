import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";
import { BackTopBar } from "@/components/top-bar";

import { BookSearchRow, SearchBox, SearchInput } from "./search-box";
import { SearchResultsArea, SearchResultsSkeleton } from "./search-results";

export const metadata: Metadata = { title: "책 검색 · 독서 기록" };

// 책 검색(/library/search): 카카오 책 검색 → 결과에서 [담기] → 내 서재 (PRD F2, UI.md 7장)
export default function LibrarySearchPage({ searchParams }: PageProps<"/library/search">) {
  return (
    <main className="flex flex-col gap-4 px-5 pt-12 pb-21">
      <BackTopBar backHref="/library" backLabel="서재" title="책 검색" />

      <Suspense
        fallback={
          <BookSearchRow>
            <div className="flex-1">
              <SearchInput />
            </div>
          </BookSearchRow>
        }
      >
        <SearchBox searchParams={searchParams} />
      </Suspense>

      <Suspense fallback={<SearchResultsSkeleton />}>
        <SearchResultsArea searchParams={searchParams} />
      </Suspense>

      <BottomTab />
    </main>
  );
}
