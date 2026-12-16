import { Card } from "@/components/card";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { getDailyActivitySummary } from "@/lib/daily-activity";
import { getCalendarData } from "@/lib/heatmap";
import { getMonthlyReview } from "@/lib/monthly-review";

import { MonthlyReviewCard, ReviewBodySkeleton } from "./monthly-review-card";

// 독서 기록표 맨 아래 월간 회고 카드 (PRD F15): 서버에서 이번 달 회고와 ‹ › 범위(가장 이른 달)를 정해 화면에 넘긴다.
// 처음 불러오기에 실패하면 /stats 오류 화면이 보인다(error.tsx)
export async function StatsMonthlyReview() {
  const [{ today, recordedDates }, { firstMonth }] = await Promise.all([
    getDailyActivitySummary(),
    getCalendarData(),
  ]);
  const review = await getMonthlyReview(today.slice(0, 7));

  return (
    <MonthlyReviewCard
      today={today}
      firstMonth={firstMonth}
      initialReview={review}
      isNewAccount={recordedDates.size === 0}
    />
  );
}

// 불러오는 동안: 제목 두 줄 + 카드 내용 자리표시
export function StatsMonthlyReviewSkeleton() {
  return (
    <Card className="flex flex-col gap-4 border-accent-bg bg-accent-bg">
      <LoadingState className="flex flex-col gap-1">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-4 w-20" />
      </LoadingState>
      <ReviewBodySkeleton />
    </Card>
  );
}
