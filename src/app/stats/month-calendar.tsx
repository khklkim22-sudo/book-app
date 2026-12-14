"use client";

import { useState } from "react";

import { cellColor, describe, HeatmapLegend } from "@/components/heatmap-grid";
import { Button } from "@/components/ui/button";
import { formatHomeDate } from "@/lib/day-format";
import type { DayActivity } from "@/lib/heatmap";

const WEEKDAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

// "2026-12"에서 n달 앞뒤로 옮긴 달
function shiftMonth(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const date = new Date(Date.UTC(y!, m! - 1 + n, 1));
  return date.toISOString().slice(0, 7);
}

// "2026-12"의 날짜들("2026-12-01" …)과 1일의 요일(0 = 일요일)
function monthDays(month: string): { days: string[]; firstWeekday: number } {
  const [y, m] = month.split("-").map(Number);
  const count = new Date(Date.UTC(y!, m!, 0)).getUTCDate(); // 다음 달 0일 = 이번 달 마지막 날
  const days = Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
  return { days, firstWeekday: new Date(`${month}-01T00:00:00Z`).getUTCDay() };
}

const NO_ACTIVITY: DayActivity = { noteCount: 0, finishedCount: 0, stoppedCount: 0 };

/**
 * 독서 기록표의 월간 달력 (PRD F7, UI.md 6장)
 * - "2026년 12월" + ‹ › 로 달 이동. 가장 이른 달(firstMonth)보다 앞, 이번 달보다 뒤로는 못 감
 * - 일~토 7열, 칸 높이 36px, 칸 안에 날짜 숫자. 칸 색·오늘 표시·누른 칸 표시·결과 문구는 기록표와 같다
 * - 오늘 뒤의 날은 숫자만(누를 수 없음)
 */
export function MonthCalendar({
  today,
  firstMonth,
  days,
}: {
  today: string;
  firstMonth: string;
  days: Record<string, DayActivity>;
}) {
  const thisMonth = today.slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [selected, setSelected] = useState<string | null>(null);

  const { days: dates, firstWeekday } = monthDays(month);
  const [year, monthNumber] = month.split("-").map(Number);
  const recordedCount = dates.filter((d) => (days[d]?.noteCount ?? 0) > 0).length;

  const cellOf = (day: string) => ({
    day,
    label: formatHomeDate(day),
    ...(days[day] ?? NO_ACTIVITY),
    isToday: day === today,
  });

  function move(n: number) {
    setMonth(shiftMonth(month, n));
    setSelected(null);
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <Button
          variant="text"
          size="text"
          className="-ml-2 min-w-11 text-text"
          aria-label="지난 달"
          disabled={month <= firstMonth}
          onClick={() => move(-1)}
        >
          ‹
        </Button>
        <p className="text-body font-bold" aria-live="polite">
          {year}년 {monthNumber}월
        </p>
        <Button
          variant="text"
          size="text"
          className="-mr-2 min-w-11 text-text"
          aria-label="다음 달"
          disabled={month >= thisMonth}
          onClick={() => move(1)}
        >
          ›
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAY_NAMES.map((name) => (
          <p key={name} aria-hidden className="text-center text-sub text-text-sub">
            {name}
          </p>
        ))}

        {/* 1일 앞의 빈칸 */}
        {Array.from({ length: firstWeekday }, (_, i) => (
          <div key={`blank-${i}`} aria-hidden />
        ))}

        {dates.map((day) => {
          const dayNumber = Number(day.slice(8));
          if (day > today) {
            return (
              <div key={day} aria-hidden className="flex h-9 items-center justify-center text-sub text-text-sub">
                {dayNumber}
              </div>
            );
          }

          const cell = cellOf(day);
          const color = cellColor(cell);
          const isSelected = day === selected;
          const name = describe(cell);
          return (
            <button
              key={day}
              type="button"
              aria-label={name}
              aria-pressed={isSelected}
              title={name}
              onClick={() => setSelected(isSelected ? null : day)}
              className={[
                "flex h-9 items-center justify-center rounded-[3px] text-sub outline-offset-1",
                color,
                // 칸 색이 있으면 흰 글자 (UI.md 6장)
                color === "bg-track" ? "text-text" : "text-surface",
                // 기록표와 같은 표시: 누른 칸은 text 테두리, 오늘 칸은 primary 테두리 (누른 칸이 먼저)
                isSelected ? "outline-2 outline-text" : cell.isToday ? "outline-2 outline-primary" : "",
                "focus-visible:outline-2 focus-visible:outline-text",
              ].join(" ")}
            >
              {dayNumber}
            </button>
          );
        })}
      </div>

      <HeatmapLegend />

      <p className="text-sub text-text-sub" aria-live="polite">
        {selected ? describe(cellOf(selected)) : `${monthNumber}월 기록한 날 ${recordedCount}일`}
      </p>
    </>
  );
}
