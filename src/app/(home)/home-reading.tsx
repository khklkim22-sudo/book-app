import Link from "next/link";

import { BookCover } from "@/components/book-cover";
import { Card } from "@/components/card";
import { ProgressBar } from "@/components/progress-bar";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";

import { progressPercent } from "@/app/library/book-info";

import { getFirstSteps, getReadingBook } from "./home-data";

// 홈 '읽는 중' (PRD F5·Q16, UI.md 5장 책 카드(가로형)):
// 가장 최근에 바뀐 읽는 중 책 1권. 누르면 책 상세. 2권 이상이면 "읽는 중 N권 모두 보기"(서재로)
export async function HomeReading() {
  const [{ book, readingCount }, firstSteps] = await Promise.all([getReadingBook(), getFirstSteps()]);

  if (!book) {
    // 한 화면에 주 버튼 1개 규칙: 새 계정은 기록표 카드에 [기록 추가]가 있으므로 여기는 보조 버튼 (DECISIONS 2026-12-13)
    // 첫 걸음 카드가 보이는 동안에는 거기에 [책 검색]이 있으므로 버튼을 숨긴다 (PRD F11)
    return (
      <section className="flex flex-col gap-3">
        <h2 className="text-subtitle">읽는 중</h2>
        <Card className="flex flex-col items-center gap-2 py-6 text-center">
          <p className="text-body font-bold">읽고 있는 책이 없어요</p>
          <p className="text-body text-text-sub">서재에 책을 담으면 여기에 보여요.</p>
          {!firstSteps.show && (
            <Link href="/library/search" className={`mt-1 ${buttonVariants({ variant: "secondary" })}`}>
              책 찾기
            </Link>
          )}
        </Card>
      </section>
    );
  }

  const percent = progressPercent(book);
  const authors = book.authors.join(", ");
  const pages = percent !== null ? `${book.currentPage} / ${book.totalPages}쪽` : null;
  const byline = [authors, pages].filter(Boolean).join(" · ");
  const caption = `${percent !== null ? `${percent}%` : "쪽수 입력 전"} · 밑줄 ${book.noteCount}개`;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-subtitle">읽는 중</h2>
      <Card className="flex flex-col gap-3">
        {/* 버튼 위 부분을 누르면 책 상세. 누르는 동안 track 배경 (PRD F14, UI.md 4장) */}
        <Link href={`/books/${book.id}`} className="-m-2 flex gap-4 rounded-lg p-2 active:bg-track">
          <BookCover src={book.thumbnailUrl} title={book.title} width={52} height={74} className="h-18.5 w-13" />
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
            <div className="flex flex-col gap-1">
              <p className="line-clamp-1 text-body font-bold">{book.title}</p>
              {byline && <p className="line-clamp-1 text-sub text-text-sub">{byline}</p>}
            </div>
            <ProgressBar value={percent ?? 0} label={`${book.title} 진행률`} />
            <p className="text-sub text-text-sub">{caption}</p>
          </div>
        </Link>
        {/* 홈에서 바로 이 책의 기록 추가 (PRD F14). 주 버튼 1개 규칙 때문에 보조 버튼,
            첫 걸음 카드가 보이는 동안에는 거기에 [기록 추가]가 있으므로 숨긴다 (PRD F11) */}
        {!firstSteps.show && (
          <Link
            href={`/notes/new?book=${book.id}`}
            className={`w-full ${buttonVariants({ variant: "secondary" })}`}
          >
            밑줄·메모 추가
          </Link>
        )}
      </Card>
      {readingCount >= 2 && (
        <Link
          href="/library"
          className="flex h-11 items-center justify-center rounded-lg text-sub text-text-sub active:bg-track"
        >
          읽는 중 {readingCount}권 모두 보기 ›
        </Link>
      )}
    </section>
  );
}

// 불러오는 동안: 소제목은 그대로, 책 카드 자리에 회색 자리표시
export function HomeReadingSkeleton() {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-subtitle">읽는 중</h2>
      <LoadingState>
        <Card className="flex flex-col gap-3">
          <div className="flex gap-4">
            <Skeleton className="h-18.5 w-13 rounded-none" />
            <div className="flex flex-1 flex-col justify-center gap-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-1.5 w-full" />
            </div>
          </div>
          {/* [밑줄·메모 추가] 버튼 자리 (PRD F14) */}
          <Skeleton className="h-12 w-full" />
        </Card>
      </LoadingState>
    </section>
  );
}
