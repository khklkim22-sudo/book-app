"use client";

import { useState } from "react";

export type HeatmapCell = {
  day: string;
  /** "12월 13일 일요일" */
  label: string;
  /** 그 날 기록 수. 1 이상이면 '기록한 날' */
  noteCount: number;
  /** 그 날 완독한 책 수. 1 이상이면 칸 가운데 점 */
  finishedCount: number;
  isToday: boolean;
} | null;

/** "12월 10일 목요일 · 기록 3개 · 완독 1권" (UI.md 4장 기록표) */
function describe(cell: NonNullable<HeatmapCell>): string {
  const notes = cell.noteCount > 0 ? `기록 ${cell.noteCount}개` : "기록 없음";
  const finished = cell.finishedCount > 0 ? ` · 완독 ${cell.finishedCount}권` : "";
  const today = cell.isToday ? " (오늘)" : "";
  return `${cell.label} · ${notes}${finished}${today}`;
}

/**
 * 기록표 칸 + 안내 한 줄 + 아래 한 줄 (PRD F5, UI.md 4장)
 * - cells: 15열 × 7행, 열(주) 순서로 들어 있음. null은 오늘 뒤의 날(그리지 않음)
 * - 칸 색은 기록 여부, 완독한 날은 칸 가운데 점
 * - 칸을 누르면 아래 줄에 그 날 날짜·기록 수·완독 권수. 같은 칸을 다시 누르면 처음 문구(summary)로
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
          const recorded = cell.noteCount > 0;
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
                "flex size-3.5 items-center justify-center rounded-[3px] outline-offset-1",
                recorded ? "bg-progress" : "bg-track",
                // 누른 칸은 text 테두리, 오늘 칸은 primary 테두리 (누른 칸이 먼저)
                isSelected ? "outline-2 outline-text" : cell.isToday ? "outline-2 outline-primary" : "",
                "focus-visible:outline-2 focus-visible:outline-text",
              ].join(" ")}
            >
              {/* 완독한 날: 가운데 4px 점. 초록 칸엔 흰 점, 회색 칸엔 primary 점 */}
              {cell.finishedCount > 0 && (
                <span
                  aria-hidden
                  className={`size-1 rounded-full ${recorded ? "bg-surface" : "bg-primary"}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 안내 한 줄: 색·점만으로 뜻을 전하지 않도록 (UI.md 9장). 화면 읽기 기능은 칸 이름으로 알 수 있어 건너뜀 */}
      <div aria-hidden className="flex items-center gap-3 text-sub text-text-sub">
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-[3px] bg-progress" />
          기록한 날
        </span>
        <span className="flex items-center gap-1">
          <span className="flex size-2 items-center justify-center rounded-[3px] bg-track">
            <span className="size-1 rounded-full bg-primary" />
          </span>
          완독한 날
        </span>
      </div>

      <p className="text-sub text-text-sub" aria-live="polite">
        {selectedCell ? describe(selectedCell) : summary}
      </p>
    </>
  );
}
