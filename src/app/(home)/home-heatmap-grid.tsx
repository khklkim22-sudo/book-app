"use client";

import { useState } from "react";

export type HeatmapCell = {
  day: string;
  /** "12월 13일 일요일" */
  label: string;
  recorded: boolean;
  isToday: boolean;
} | null;

/**
 * 기록표 칸 + 아래 한 줄 (PRD F5, UI.md 4장)
 * - cells: 15열 × 7행, 열(주) 순서로 들어 있음. null은 오늘 뒤의 날(그리지 않음)
 * - 칸을 누르면 아래 줄에 그 날 날짜·기록 여부. 같은 칸을 다시 누르면 처음 문구(summary)로
 */
export function HeatmapGrid({
  cells,
  summary,
}: {
  cells: HeatmapCell[];
  summary: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedCell = cells.find((cell) => cell?.day === selected) ?? null;

  return (
    <>
      {/* 위에서 아래로 일~토, 왼쪽에서 오른쪽으로 오래된 주 → 이번 주. 15칸 × 14px + 간격 4px → 폭 266px */}
      <div className="grid grid-flow-col grid-rows-7 justify-start gap-1">
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} className="size-3.5" aria-hidden />;

          const isSelected = cell.day === selected;
          const name = `${cell.label} ${cell.recorded ? "기록함" : "기록 없음"}${cell.isToday ? " (오늘)" : ""}`;
          return (
            <button
              key={cell.day}
              type="button"
              aria-label={name}
              aria-pressed={isSelected}
              title={name}
              onClick={() => setSelected(isSelected ? null : cell.day)}
              className={[
                "size-3.5 rounded-[3px] outline-offset-1",
                cell.recorded ? "bg-progress" : "bg-track",
                // 누른 칸은 text 테두리, 오늘 칸은 primary 테두리 (누른 칸이 먼저)
                isSelected ? "outline-2 outline-text" : cell.isToday ? "outline-2 outline-primary" : "",
                "focus-visible:outline-2 focus-visible:outline-text",
              ].join(" ")}
            />
          );
        })}
      </div>

      <p className="text-sub text-text-sub" aria-live="polite">
        {selectedCell
          ? `${selectedCell.label} · ${selectedCell.recorded ? "기록함" : "기록 없음"}${selectedCell.isToday ? " (오늘)" : ""}`
          : summary}
      </p>
    </>
  );
}
