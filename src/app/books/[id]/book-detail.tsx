import Link from "next/link";
import { BookXIcon } from "lucide-react";

import { BookCover } from "@/components/book-cover";
import { Card } from "@/components/card";
import { ProgressBar } from "@/components/progress-bar";
import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { Button, buttonVariants } from "@/components/ui/button";

import { progressPercent } from "@/app/library/book-info";
import { getMyBook } from "@/app/library/my-books";

import { DeleteBookButton } from "./delete-book-button";
import { PageRecorder } from "./page-recorder";
import { StatusPicker } from "./status-picker";

// 책 상세 내용: 표지·제목·저자·출판사·상태 배지, 진행 카드, 버튼 두 개, 맨 아래 "서재에서 삭제" (UI.md 6장)
// "내 기록 N" + 기록 목록은 기록(notes) 기능(F4)을 만들 때 붙인다
export async function BookDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getMyBook(id);

  if (!book) {
    return (
      <EmptyState
        icon={BookXIcon}
        title="책을 찾을 수 없어요"
        description="서재에서 지운 책이거나 잘못된 주소예요."
        action={
          <Link href="/library" className={buttonVariants({ variant: "primary" })}>
            서재로
          </Link>
        }
      />
    );
  }

  const percent = progressPercent(book);
  const byline = [book.authors.join(", "), book.publisher].filter(Boolean).join(" · ");

  return (
    <>
      <section className="flex gap-4">
        <BookCover src={book.thumbnailUrl} title={book.title} width={88} height={128} className="h-32 w-22" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h1 className="line-clamp-3 text-title-book">{book.title}</h1>
          {byline && <p className="line-clamp-2 text-sub text-text-sub">{byline}</p>}
          <StatusPicker
            bookId={book.id}
            status={book.status}
            startedAt={book.startedAt}
            finishedAt={book.finishedAt}
            rating={book.rating}
            oneLineReview={book.oneLineReview}
          />
        </div>
      </section>

      <Card className="flex flex-col gap-3">
        {percent === null ? (
          <p className="text-body text-text-sub">쪽수를 입력해 주세요</p>
        ) : (
          <div className="flex items-baseline justify-between">
            <p className="text-body">
              {book.currentPage} / {book.totalPages}쪽
            </p>
            <p className="text-body font-bold text-primary">{percent}%</p>
          </div>
        )}
        <ProgressBar value={percent ?? 0} label={`${book.title} 진행률`} className="h-2" />
      </Card>

      {/* [밑줄·메모 추가]는 기록 추가(F3) 단계에서 연결한다 */}
      <div className="grid grid-cols-2 gap-2">
        <PageRecorder bookId={book.id} currentPage={book.currentPage} totalPages={book.totalPages} />
        <Button variant="primary" disabled>
          밑줄·메모 추가
        </Button>
      </div>

      {/* 기록 목록(F4)이 생기면 그 아래, 화면 맨 아래에 둔다 */}
      <DeleteBookButton bookId={book.id} />
    </>
  );
}

// 불러오는 동안: 표지·제목·배지·진행 카드·버튼 모양의 회색 자리표시
export function BookDetailSkeleton() {
  return (
    <LoadingState className="flex flex-col gap-6">
      <div className="flex gap-4">
        <Skeleton className="h-32 w-22 rounded-none" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-7 w-32 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-21 w-full" />
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    </LoadingState>
  );
}
