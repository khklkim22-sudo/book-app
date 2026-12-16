"use client";

import { cn } from "cn";

// UI.md 5장 '정렬 선택': "페이지순 · 최신순"처럼 글자 버튼을 · 로 나란히(sub).
// 고른 쪽은 text 굵게, 나머지는 text-sub. 누르는 영역 높이 44px.
// 책 상세 "내 기록 N"(페이지순 · 최신순), 서재 "최근 완독"(별점순 · 날짜순)에서 함께 쓴다
export function SortToggle<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  /** 화면 읽기 프로그램이 읽는 이름. 예: "기록 정렬" */
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex items-center text-sub">
      {options.map((option, i) => {
        const selected = option.value === value;
        return (
          <span key={option.value} className="flex items-center">
            {i > 0 && (
              <span aria-hidden className="text-text-sub">
                ·
              </span>
            )}
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={cn(
                "h-11 px-2 transition-colors active:opacity-60",
                selected ? "font-bold text-text" : "text-text-sub"
              )}
            >
              {option.label}
            </button>
          </span>
        );
      })}
    </div>
  );
}
