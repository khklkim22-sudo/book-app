import Link from "next/link";

import { Card } from "@/components/card";
import { HeatmapGrid } from "@/components/heatmap-grid";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";
import { getHeatmapData } from "@/lib/heatmap";

import { getFirstSteps } from "./home-data";

const WEEKS = 15;

// 홈 기록표 카드 (PRD F5, UI.md 4·5장): 최근 15주, 기록한 날은 기록 수에 따라 초록 4단계(PRD F17) / 안 한 날 track.
// 칸 색: 완독 > 중단 > 기록 + 안내 한 줄. 오늘 칸 테두리, 칸을 누르면 아래 줄에 날짜·기록 수·완독 권수. 제목 줄 "자세히 ›"를 누르면 /stats (PRD F7)
export async function HomeHeatmap() {
  const [{ cells, recordedCount, isNewAccount }, firstSteps] = await Promise.all([
    getHeatmapData(WEEKS),
    getFirstSteps(),
  ]);

  return (
    <Card className="flex flex-col gap-3">
      {/* 제목 줄을 누르면 독서 기록표(/stats)로 (PRD F7). 칸은 눌러서 그 날 결과를 보는 데 쓰므로 제목 줄만 링크 */}
      <Link
        href="/stats"
        className="-mx-2 -my-2 flex h-11 items-center justify-between rounded-lg px-2 active:bg-track"
      >
        <h2 className="text-subtitle">기록표</h2>
        <span className="text-sub text-text-sub">자세히 ›</span>
      </Link>

      <HeatmapGrid
        cells={cells}
        summary={`최근 ${WEEKS}주 · 기록한 날 ${recordedCount}일`}
      />

      {/* 기록이 한 번도 없는 새 계정: 경고색 없이 빈칸 + 첫 기록 안내 (PRD F5 완료 기준).
          첫 걸음 카드가 보이는 동안에는 [기록 추가]를 숨긴다(주 버튼 1개, PRD F11) */}
      {isNewAccount && (
        <div className="flex flex-col items-center gap-2 pt-2 text-center">
          <p className="text-body font-bold">아직 기록이 없어요</p>
          <p className="text-body text-text-sub">밑줄 한 줄을 남기면 오늘 칸이 채워져요.</p>
          {!firstSteps.show && (
            <Link href="/notes/new" className={`mt-1 ${buttonVariants({ variant: "primary" })}`}>
              기록 추가
            </Link>
          )}
        </div>
      )}
    </Card>
  );
}

// 불러오는 동안: 제목은 그대로, 칸 자리에 회색 상자 하나
export function HomeHeatmapSkeleton() {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-subtitle">기록표</h2>
      <LoadingState className="flex flex-col gap-3">
        {/* 15칸×14px + 14간격×4px = 266px, 7칸×14px + 6간격×4px = 122px */}
        <Skeleton className="h-30.5 w-66.5" />
        {/* 안내 한 줄, 아래 문구 한 줄 */}
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-40" />
      </LoadingState>
    </Card>
  );
}
