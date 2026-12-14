import Link from "next/link";

import { Card } from "@/components/card";
import { HeatmapGrid } from "@/components/heatmap-grid";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";
import { getHeatmapData } from "@/lib/heatmap";

const WEEKS = 20;

// 독서 기록표의 기록표 카드 (PRD F7, UI.md 6장): 최근 20주, 칸 색·칸 누르면 나오는 결과 줄은 홈 기록표와 같다.
// 칸은 카드 폭에 맞춰 늘고 줄어든다(간격 3px, DECISIONS 2026-12-14). [기록표 | 달력] 전환은 다음 체크리스트 항목에서
export async function StatsHeatmap() {
  const { cells, recordedCount, isNewAccount } = await getHeatmapData(WEEKS);

  return (
    <Card className="flex flex-col gap-3">
      <HeatmapGrid cells={cells} summary={`최근 ${WEEKS}주 · 기록한 날 ${recordedCount}일`} fluid />

      {/* 기록이 한 번도 없는 새 계정: 경고색 없이 빈칸 + 첫 기록 안내 (PRD F7 완료 기준) */}
      {isNewAccount && (
        <div className="flex flex-col items-center gap-2 pt-2 text-center">
          <p className="text-body font-bold">아직 기록이 없어요</p>
          <p className="text-body text-text-sub">밑줄 한 줄을 남기면 오늘 칸이 채워져요.</p>
          <Link href="/notes/new" className={`mt-1 ${buttonVariants({ variant: "primary" })}`}>
            기록 추가
          </Link>
        </div>
      )}
    </Card>
  );
}

// 불러오는 동안: 칸 자리에 회색 상자(20열 × 7행 비율) + 안내 한 줄·아래 문구 자리
export function StatsHeatmapSkeleton() {
  return (
    <Card>
      <LoadingState className="flex flex-col gap-3">
        <Skeleton className="aspect-[20/7] w-full" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-40" />
      </LoadingState>
    </Card>
  );
}
