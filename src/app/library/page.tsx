import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";
import { LoadingState, Skeleton } from "@/components/screen-states";

import { AllNotes, AllNotesSkeleton, NoteCount } from "./all-notes";
import { LibraryContent, LibraryContentSkeleton, TotalCount } from "./library-content";
import { LibraryViewSwitch } from "./library-view-switch";
import { BookSearchRow, SearchInput } from "./search/search-box";
import { readNoteChip, readNoteQuery, readView } from "./view";

export const metadata: Metadata = { title: "내 서재 · 독서 기록" };

// 서재(/library): 제목 "내 서재" + '책 / 기록' 전환 (PRD F2·F4, UI.md 6장)
// 책: "총 N권", 검색창, 상태 칩 4개, 책 그리드(3열), 최근 완독
// 기록(?view=notes): "기록 N개", 기록 검색창(&q=검색어), 모든 기록 날짜순
export default function LibraryPage({ searchParams }: PageProps<"/library">) {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <Suspense fallback={<LibrarySkeleton />}>
        <Library searchParams={searchParams} />
      </Suspense>

      <BottomTab />
    </main>
  );
}

async function Library({ searchParams }: { searchParams: PageProps<"/library">["searchParams"] }) {
  const params = await searchParams;
  const view = readView(params);

  return (
    <>
      <div className="flex items-baseline justify-between">
        <h1 className="text-title">내 서재</h1>
        <Suspense fallback={<Skeleton className="h-4 w-12" />}>
          {view === "notes" ? <NoteCount /> : <TotalCount />}
        </Suspense>
      </div>

      <LibraryViewSwitch view={view} />

      {view === "notes" ? (
        <Suspense fallback={<AllNotesSkeleton />}>
          <AllNotes query={readNoteQuery(params)} chip={readNoteChip(params)} />
        </Suspense>
      ) : (
        <>
          {/* 검색어를 입력하고 Enter → /library/search?q=검색어. 오른쪽 버튼 → 바코드 스캔 */}
          <div className="-mt-2">
            <BookSearchRow>
              <Form action="/library/search" role="search" className="flex-1">
                <SearchInput />
              </Form>
            </BookSearchRow>
          </div>

          <Suspense fallback={<LibraryContentSkeleton />}>
            <LibraryContent />
          </Suspense>
        </>
      )}
    </>
  );
}

// 주소를 읽는 동안: 제목 + 전환 버튼 자리 + 책 자리표시
function LibrarySkeleton() {
  return (
    <>
      <h1 className="text-title">내 서재</h1>
      <LoadingState>
        <Skeleton className="h-13 w-full" />
      </LoadingState>
      <LibraryContentSkeleton />
    </>
  );
}
