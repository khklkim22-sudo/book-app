import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";
import { BackTopBar } from "@/components/top-bar";

import { StatsBadges, StatsBadgesSkeleton } from "./stats-badges";
import { StatsGoals, StatsGoalsSkeleton } from "./stats-goals";
import { StatsHeatmap, StatsHeatmapSkeleton } from "./stats-heatmap";
import { StatsMonthlyReview, StatsMonthlyReviewSkeleton } from "./monthly-review";
import { StatsSummary, StatsSummarySkeleton } from "./stats-summary";

export const metadata: Metadata = { title: "독서 기록표 · 독서 기록" };

// 독서 기록표(/stats) (PRD F7, UI.md 6장): 홈 하위 화면, 하단 탭은 '홈'.
// 위에서 아래로 숫자 카드 3개 → 기록표 카드 → 목표 카드 → 배지 카드(PRD F18) → 월간 회고 카드(PRD F15)
export default function StatsPage() {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <BackTopBar backHref="/" backLabel="홈" title="독서 기록표" />

      <Suspense fallback={<StatsSummarySkeleton />}>
        <StatsSummary />
      </Suspense>

      <Suspense fallback={<StatsHeatmapSkeleton />}>
        <StatsHeatmap />
      </Suspense>

      <Suspense fallback={<StatsGoalsSkeleton />}>
        <StatsGoals />
      </Suspense>

      <Suspense fallback={<StatsBadgesSkeleton />}>
        <StatsBadges />
      </Suspense>

      <Suspense fallback={<StatsMonthlyReviewSkeleton />}>
        <StatsMonthlyReview />
      </Suspense>

      <BottomTab />
    </main>
  );
}
