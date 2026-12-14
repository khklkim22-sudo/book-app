"use client";

import { useState } from "react";

import { HeatmapGrid, type HeatmapCell } from "@/components/heatmap-grid";
import { SegmentedControl } from "@/components/segmented-control";
import type { DayActivity } from "@/lib/heatmap";

import { MonthCalendar } from "./month-calendar";

type ChartView = "heatmap" | "calendar";

const OPTIONS: { value: ChartView; label: string }[] = [
  { value: "heatmap", label: "기록표" },
  { value: "calendar", label: "달력" },
];

// 독서 기록표 카드 위쪽 [기록표 | 달력] 전환 (PRD F7). 처음엔 기록표, 새로고침하면 다시 기록표
export function StatsChartSwitch({
  heatmap,
  calendar,
}: {
  heatmap: { cells: HeatmapCell[]; summary: string };
  calendar: { today: string; firstMonth: string; days: Record<string, DayActivity> };
}) {
  const [view, setView] = useState<ChartView>("heatmap");

  return (
    <>
      <SegmentedControl label="기록 보기" options={OPTIONS} value={view} onChange={setView} />
      {view === "heatmap" ? (
        <HeatmapGrid cells={heatmap.cells} summary={heatmap.summary} fluid />
      ) : (
        <MonthCalendar {...calendar} />
      )}
    </>
  );
}
