"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { BookCover } from "@/components/book-cover";
import { Card } from "@/components/card";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatMonthDay } from "@/app/library/book-info";
import { callAction } from "@/lib/call-action";
import { EmotionIcon } from "@/components/emotion-icon";
import { EMOTIONS } from "@/lib/emotions";
import { shiftMonth } from "@/lib/month";
import type { MonthlyReview } from "@/lib/monthly-review";

import { loadMonthlyReview } from "./actions";

const MAX_COVERS = 5;

/**
 * 독서 기록표 맨 아래 월간 회고 카드 (PRD F15, UI.md 6장): accent-bg 바탕
 * - 처음엔 이번 달(지금까지). ‹ › 로 달 이동, 범위는 달력과 같다(firstMonth ~ 이번 달)
 * - 다른 달은 그때 서버에서 불러오고, 한 번 본 달은 다시 불러오지 않는다
 * - 숫자 3칸 → 가장 많이 기록한 책 → 많이 붙인 감정 칩 → 완독 표지 → [AI와 돌아보기]. 지난달 비교 문구·경고색 없음
 */
export function MonthlyReviewCard({
  today,
  firstMonth,
  initialReview,
  isNewAccount,
}: {
  today: string;
  firstMonth: string;
  initialReview: MonthlyReview;
  /** 기록이 한 번도 없는 계정: ‹ › 를 숨기고, 빈 안내에 버튼을 두지 않는다(기록표 카드에 이미 [기록 추가]) */
  isNewAccount: boolean;
}) {
  const thisMonth = today.slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [reviews, setReviews] = useState<Record<string, MonthlyReview>>({ [thisMonth]: initialReview });
  const [error, setError] = useState<string | null>(null);
  // 빠르게 여러 번 누르면 늦게 온 예전 달 결과가 화면을 덮지 않도록, 지금 보는 달을 기억한다
  const currentMonth = useRef(thisMonth);

  async function load(target: string) {
    setError(null);
    const result = await callAction(loadMonthlyReview(target));
    if (currentMonth.current !== target) return;
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setReviews((prev) => ({ ...prev, [target]: result.review }));
  }

  function move(n: number) {
    const target = shiftMonth(month, n);
    currentMonth.current = target;
    setMonth(target);
    setError(null);
    if (!reviews[target]) void load(target);
  }

  const review = reviews[month];
  const monthLabel = formatMonth(month, thisMonth);

  return (
    <Card className="flex flex-col gap-4 border-accent-bg bg-accent-bg text-accent-text">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-subtitle text-accent-text-strong" aria-live="polite">
            {monthLabel} 회고
          </h2>
          {month === thisMonth && <p className="text-sub">{formatMonthDay(today)}까지</p>}
        </div>
        {!isNewAccount && (
          <div className="-mt-2.5 -mr-2 flex">
            <Button
              variant="text"
              size="text"
              className="min-w-11 text-accent-text-strong"
              aria-label="지난 달 회고"
              disabled={month <= firstMonth}
              onClick={() => move(-1)}
            >
              ‹
            </Button>
            <Button
              variant="text"
              size="text"
              className="min-w-11 text-accent-text-strong"
              aria-label="다음 달 회고"
              disabled={month >= thisMonth}
              onClick={() => move(1)}
            >
              ›
            </Button>
          </div>
        )}
      </div>

      {error ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-body">{error}</p>
          <Button variant="secondary" className="w-full" onClick={() => void load(month)}>
            다시 시도
          </Button>
        </div>
      ) : !review ? (
        <ReviewBodySkeleton />
      ) : review.noteCount === 0 && review.finishedBooks.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center">
          {month === thisMonth ? (
            <>
              <p className="text-body">{monthLabel}에는 아직 기록이 없어요</p>
              {!isNewAccount && (
                <Link href="/notes/new" className={`w-full ${buttonVariants({ variant: "secondary" })}`}>
                  기록 추가
                </Link>
              )}
            </>
          ) : (
            <p className="text-body">{monthLabel}에는 기록이 없어요</p>
          )}
        </div>
      ) : (
        <ReviewBody review={review} monthLabel={monthLabel} />
      )}
    </Card>
  );
}

// "2026-12" → "12월". 올해가 아니면 "2025년 12월"
function formatMonth(month: string, thisMonth: string): string {
  const label = `${Number(month.slice(5, 7))}월`;
  return month.slice(0, 4) === thisMonth.slice(0, 4) ? label : `${month.slice(0, 4)}년 ${label}`;
}

function ReviewBody({ review, monthLabel }: { review: MonthlyReview; monthLabel: string }) {
  const covers = review.finishedBooks.slice(0, MAX_COVERS);
  const moreCount = review.finishedBooks.length - covers.length;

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
                  className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full bg-surface px-2 text-sub whitespace-nowrap ${emotion.textClassName}`}
                >
                  <EmotionIcon emotion={emotion.key} className="size-3" />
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

      {/* AI 대화를 열고 입력창에 질문만 채워 둔다. 보내기 전에는 하루 5회 횟수가 줄지 않는다 (PRD F15 Q23) */}
      <Link
        href={`/chat?q=${encodeURIComponent(`${monthLabel} 내 기록을 돌아봐 줘`)}`}
        className={`w-full ${buttonVariants({ variant: "secondary" })}`}
      >
        AI와 돌아보기
      </Link>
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

// 카드 내용 자리표시: 숫자 3칸 + 아래 한 줄. 처음 불러올 때와 ‹ › 로 다른 달을 불러올 때 함께 쓴다
export function ReviewBodySkeleton() {
  return (
    <LoadingState className="flex flex-col gap-4">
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
  );
}
