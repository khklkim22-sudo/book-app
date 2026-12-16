"use client";

import { useState } from "react";

export type HeatmapCell = {
  day: string;
  /** "12월 13일 일요일" */
  label: string;
  /** 그 날 기록 수. 1 이상이면 '기록한 날' */
  noteCount: number;
  /** 그 날 완독한 책 수. 1 이상이면 finish 칸 */
  finishedCount: number;
  /** 그 날 중단한 책 수. 1 이상이면(완독이 없을 때) stop 칸 */
  stoppedCount: number;
  isToday: boolean;
} | null;

// 기록 단계 색: 그날 기록 1개·2개·3개·4개 이상 (PRD F17)
const HEAT_COLORS = ["bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"] as const;

/** 칸 색: 하루에 여러 일이면 완독 > 중단 > 기록 단계 순으로 한 색 (UI.md 2·4장 기록표, PRD F17) */
export function cellColor(cell: NonNullable<HeatmapCell>): string {
  if (cell.finishedCount > 0) return "bg-finish";
  if (cell.stoppedCount > 0) return "bg-stop";
  if (cell.noteCount > 0) return HEAT_COLORS[Math.min(cell.noteCount, 4) - 1]!;
  return "bg-track";
}

/** "12월 10일 목요일 · 기록 3개 · 완독 1권 · 중단 1권" (UI.md 4장 기록표) */
export function describe(cell: NonNullable<HeatmapCell>): string {
  const notes = cell.noteCount > 0 ? `기록 ${cell.noteCount}개` : "기록 없음";
  const finished = cell.finishedCount > 0 ? ` · 완독 ${cell.finishedCount}권` : "";
  const stopped = cell.stoppedCount > 0 ? ` · 중단 ${cell.stoppedCount}권` : "";
  const today = cell.isToday ? " (오늘)" : "";
  return `${cell.label} · ${notes}${finished}${stopped}${today}`;
}

// 안내 한 줄 뒤쪽: [칸 색, 이름]
const LEGEND = [
  ["bg-finish", "완독"],
  ["bg-stop", "중단"],
] as const;

/**
 * 기록표 칸 + 안내 한 줄 + 아래 한 줄 (PRD F5, UI.md 4장)
 * - cells: N열(주) × 7행, 열(주) 순서로 들어 있음. null은 오늘 뒤의 날(그리지 않음)
 * - fluid: 없으면 홈 크기(칸 14px·간격 4px), 있으면 독서 기록표 크기(간격 3px, 칸은 카드 폭에 맞춰 늘고 줄어드는 정사각형. PRD F7)
 * - 칸 색은 완독(파랑) > 중단(주황) > 기록(초록 4단계: 그날 기록 수, PRD F17), 아무것도 없으면 회색
 * - 칸을 누르면 아래 줄에 그 날 날짜·기록 수·완독·중단 권수. 같은 칸을 다시 누르면 처음 문구(summary)로
 */
export function HeatmapGrid({
  cells,
  summary,
  fluid = false,
}: {
  cells: HeatmapCell[];
  summary: string;
  fluid?: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedCell = cells.find((cell) => cell?.day === selected) ?? null;
  const cellSize = fluid ? "aspect-square w-full" : "size-3.5";

  return (
    <>
      {/* 위에서 아래로 일~토, 왼쪽에서 오른쪽으로 오래된 주 → 이번 주.
          홈: 15칸 × 14px + 간격 4px → 폭 266px. 독서 기록표: 카드 폭을 20열이 똑같이 나눔 */}
      <div
        className={
          fluid
            ? "grid w-full auto-cols-fr grid-flow-col grid-rows-7 gap-0.75"
            : "grid grid-flow-col grid-rows-7 justify-start gap-1"
        }
      >
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} className={cellSize} aria-hidden />;

          const isSelected = cell.day === selected;
          const name = describe(cell);
          return (
            <button
              key={cell.day}
              type="button"
              aria-label={name}
              aria-pressed={isSelected}
              title={name}
              onClick={() => setSelected(isSelected ? null : cell.day)}
              className={[
                `${cellSize} rounded-[3px] outline-offset-1`,
                cellColor(cell),
                // 누른 칸은 text 테두리, 오늘 칸은 primary 테두리 (누른 칸이 먼저)
                isSelected ? "outline-2 outline-text" : cell.isToday ? "outline-2 outline-primary" : "",
                "focus-visible:outline-2 focus-visible:outline-text",
              ].join(" ")}
            />
          );
        })}
      </div>

      <HeatmapLegend />

      <p className="text-sub text-text-sub" aria-live="polite">
        {selectedCell ? describe(selectedCell) : summary}
      </p>
    </>
  );
}

/** 안내 한 줄: 적게 [heat-1~4 칸] 많이 · [finish 칸] 완독 · [stop 칸] 중단 (PRD F17). 기록표·달력이 함께 쓴다
 * 색만으로 뜻을 전하지 않도록 (UI.md 9장). 화면 읽기 기능은 칸 이름으로 알 수 있어 건너뜀 */
export function HeatmapLegend() {
  return (
    <div aria-hidden className="flex items-center gap-3 text-sub text-text-sub">
      <span className="flex items-center gap-1">
        적게
        <span className="flex gap-0.5">
          {HEAT_COLORS.map((color) => (
            <span key={color} className={`size-2 rounded-[3px] ${color}`} />
          ))}
        </span>
        많이
      </span>
      {LEGEND.map(([color, name]) => (
        <span key={name} className="flex items-center gap-1">
          <span className={`size-2 rounded-[3px] ${color}`} />
          {name}
        </span>
      ))}
    </div>
  );
}
