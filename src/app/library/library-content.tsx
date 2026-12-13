import Link from "next/link";
import { LibraryIcon } from "lucide-react";

import { BookCover } from "@/components/book-cover";
import { Card } from "@/components/card";
import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";

import { formatMonthDay } from "./book-info";
import { BookShelf } from "./book-shelf";
import { getMyBooks, type MyBook } from "./my-books";

// 제목 옆 "총 N권"
export async function TotalCount() {
  const books = await getMyBooks();
  return <p className="text-body text-text-sub">총 {books.length}권</p>;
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
      <RecentFinished books={books} />
    </>
  );
}

// "최근 완독": 완독 날짜 최신순 5권
function RecentFinished({ books }: { books: MyBook[] }) {
  const finished = books
    .filter((b) => b.status === "done")
    .sort((a, b) => (b.finishedAt ?? "").localeCompare(a.finishedAt ?? ""))
    .slice(0, 5);

  return (
    <section aria-labelledby="recent-finished" className="flex flex-col gap-3">
      <h2 id="recent-finished" className="text-subtitle">
        최근 완독
      </h2>
      {finished.length === 0 ? (
        <p className="text-body text-text-sub">다 읽은 책이 여기에 모여요.</p>
      ) : (
        <Card className="p-0">
          <ul className="divide-y divide-border">
            {finished.map((book) => (
              <li key={book.id}>
                <Link href={`/books/${book.id}`} className="flex items-center gap-3 px-4 py-3 active:bg-track">
                  <BookCover src={book.thumbnailUrl} title={book.title} width={52} height={74} className="h-18.5 w-13" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="line-clamp-2 text-body font-bold">{book.title}</p>
                    {book.authors.length > 0 && (
                      <p className="line-clamp-1 text-sub text-text-sub">{book.authors.join(", ")}</p>
                    )}
                    {book.finishedAt && (
                      <p className="text-sub text-text-sub">
                        {formatMonthDay(book.finishedAt)} 완독
                        {book.rating !== null && (
                          <>
                            {" · "}
                            <span aria-label={`별점 ${book.rating}점`}>★ {book.rating}</span>
                          </>
                        )}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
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
