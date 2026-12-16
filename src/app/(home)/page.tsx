import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";

import { HomeHeatmap, HomeHeatmapSkeleton } from "./home-heatmap";
import { HomeReading, HomeReadingSkeleton } from "./home-reading";
import { HomeSummary, HomeSummarySkeleton } from "./home-summary";

// 홈(/) (PRD F5·F14, UI.md 6장): 날짜 + 제목 → 숫자 카드 3개 → 읽는 중 책 카드 → 기록표 카드
// 가장 자주 누르는 읽는 중 카드를 기록표보다 위에 둔다 (PRD F14). 자리표시도 같은 순서
// (home)처럼 괄호로 감싼 폴더는 주소에 들어가지 않는다. 홈 전용 error.tsx를 두려고 묶었다
export default function HomePage() {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <Suspense fallback={<HomeSummarySkeleton />}>
        <HomeSummary />
      </Suspense>

      <Suspense fallback={<HomeReadingSkeleton />}>
        <HomeReading />
      </Suspense>

      <Suspense fallback={<HomeHeatmapSkeleton />}>
        <HomeHeatmap />
      </Suspense>

      <BottomTab />
    </main>
  );
}
