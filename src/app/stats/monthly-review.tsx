import Link from "next/link";

import { BookCover } from "@/components/book-cover";
import { Card } from "@/components/card";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";
import { formatMonthDay } from "@/app/library/book-info";
import { getDailyActivitySummary } from "@/lib/daily-activity";
import { EMOTIONS } from "@/lib/emotions";
import { getMonthlyReview, type MonthlyReview } from "@/lib/monthly-review";

const MAX_COVERS = 5;

// "2026-12" → "12월"
function formatMonth(month: string): string {
  return `${Number(month.slice(5, 7))}월`;
}

// 독서 기록표 맨 아래 월간 회고 카드 (PRD F15, UI.md 6장): accent-bg 바탕, 이번 달(지금까지)을 보여준다.
// 숫자 3칸 → 가장 많이 기록한 책 → 많이 붙인 감정 칩 → 완독 표지. 지난달 비교 문구·경고색 없음
export async function StatsMonthlyReview() {
  const { today, recordedDates } = await getDailyActivitySummary();
  const review = await getMonthlyReview(today.slice(0, 7));
  const monthLabel = formatMonth(review.month);
  // 기록이 한 번도 없으면 기록표 카드에 이미 [기록 추가](주 버튼)가 있으므로 여기서는 문구만 (PRD F15 상태)
  const isNewAccount = recordedDates.size === 0;

  return (
    <Card className="flex flex-col gap-4 border-accent-bg bg-accent-bg text-accent-text">
      <div className="flex flex-col gap-1">
        <h2 className="text-subtitle text-accent-text-strong">{monthLabel} 회고</h2>
        <p className="text-sub">{formatMonthDay(today)}까지</p>
      </div>

      {review.noteCount === 0 && review.finishedBooks.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-body">{monthLabel}에는 아직 기록이 없어요</p>
          {!isNewAccount && (
            <Link href="/notes/new" className={`w-full ${buttonVariants({ variant: "secondary" })}`}>
              기록 추가
            </Link>
          )}
        </div>
      ) : (
        <ReviewBody review={review} />
      )}
    </Card>
  );
}

function ReviewBody({ review }: { review: MonthlyReview }) {
  const covers = review.finishedBooks.slice(0, MAX_COVERS);
  const moreCount = review.finishedBooks.length - covers.length;
  const monthLabel = formatMonth(review.month);

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        <ReviewNumber label="완독" value={review.finishedBooks.length} unit="권" />
        <ReviewNumber label="기록한 날" value={review.recordedDays} unit="일" />
        <ReviewNumber label="기록" value={review.noteCount} unit="개" />
      </div>

      {review.topBook && (
        <Link
          href={`/books/${review.topBook.id}`}
          className="-mx-2 -my-1 flex min-h-11 flex-col justify-center rounded-lg px-2 py-1 active:opacity-70"
        >
          <span className="text-sub">가장 많이 기록한 책</span>
          <span className="text-body break-words">
            <span className="font-bold text-accent-text-strong">『{review.topBook.title}』</span>{" "}
            {review.topBook.noteCount}개
          </span>
        </Link>
      )}

      {review.topEmotions.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-sub">많이 붙인 감정</p>
          <div className="flex flex-wrap gap-2">
            {review.topEmotions.map(({ key, count }) => {
              const emotion = EMOTIONS.find((e) => e.key === key)!;
              // 카드 바탕(accent-bg)과 '적용해볼 것' 칩 바탕이 같아서, 이 카드에서는 칩 바탕을 흰색으로 (UI.md F15)
              return (
                <span
                  key={key}
                  className={`inline-flex h-6 shrink-0 items-center rounded-full bg-surface px-2 text-sub whitespace-nowrap ${emotion.textClassName}`}
                >
                  {emotion.label} {count}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {covers.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sub">{monthLabel}에 완독한 책</p>
          <div className="flex items-end gap-2">
            {covers.map((book) => (
              <Link
                key={book.id}
                href={`/books/${book.id}`}
                aria-label={`${book.title} 책 상세`}
                className="active:opacity-70"
              >
                <BookCover src={book.thumbnailUrl} title={book.title} width={44} height={66} className="h-16.5 w-11" />
              </Link>
            ))}
            {moreCount > 0 && <span className="text-sub">외 {moreCount}권</span>}
          </div>
        </div>
      )}
    </>
  );
}

// 카드 안 숫자 한 칸: 이름(sub) + 숫자(stat, accent-text-strong) + 단위(body)
function ReviewNumber({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sub">{label}</p>
      <p>
        <span className="text-stat text-accent-text-strong">{value}</span>
        <span className="ml-1 text-body">{unit}</span>
      </p>
    </div>
  );
}

// 불러오는 동안: 제목 두 줄 + 숫자 3칸 + 아래 두 줄 자리에 회색 상자
export function StatsMonthlyReviewSkeleton() {
  return (
    <Card className="border-accent-bg bg-accent-bg">
      <LoadingState className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-8 w-10" />
            </div>
          ))}
        </div>
        <Skeleton className="h-10 w-full" />
      </LoadingState>
    </Card>
  );
}
