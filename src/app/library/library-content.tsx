import Link from "next/link";
import { LibraryIcon } from "lucide-react";

import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";

import { BookShelf } from "./book-shelf";
import { getMyBooks, type MyBook } from "./my-books";
import { RecentFinished } from "./recent-finished";

// 제목 옆 "총 N권"
export async function TotalCount() {
  const books = await getMyBooks();
  return <p className="text-body text-text-sub">총 {books.length}권</p>;
}

// "최근 완독"에 보일 책: 완독 날짜 최신순 5권. 정렬(별점순·날짜순)은 이 5권 안에서만 (PRD F13)
function recentFinished(books: MyBook[]): MyBook[] {
  return books
    .filter((b) => b.status === "done")
    .sort((a, b) => (b.finishedAt ?? "").localeCompare(a.finishedAt ?? ""))
    .slice(0, 5);
}

// 상태 칩 + 책 그리드 + 최근 완독. 서재가 비어 있으면 안내 + [책 검색]
export async function LibraryContent() {
  const books = await getMyBooks();

  if (books.length === 0) {
    return (
      <EmptyState
        icon={LibraryIcon}
        title="아직 서재가 비어 있어요"
        description="읽고 있는 책을 검색해서 담아 보세요."
        action={
          <Link href="/library/search" className={buttonVariants({ variant: "primary" })}>
            책 검색
          </Link>
        }
      />
    );
  }

  return (
    <>
      <BookShelf books={books} />
      <RecentFinished books={recentFinished(books)} />
    </>
  );
}

// 불러오는 동안: 칩 4개 + 표지 6개 모양의 회색 자리표시
export function LibraryContentSkeleton() {
  return (
    <LoadingState className="flex flex-col gap-4">
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-11 w-20 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="aspect-[2/3] w-full rounded-none" />
            <Skeleton className="h-1.5 w-full rounded-full" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        ))}
      </div>
    </LoadingState>
  );
}
