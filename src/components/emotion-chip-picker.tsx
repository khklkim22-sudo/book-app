"use client";

import { cn } from "cn";

import { EMOTIONS, normalizeEmotions, type Emotion } from "@/lib/emotions";

// 감정 칩 고르기 (PRD F6, UI.md 칩 '감정 칩 고르기'): 이름 "감정" + 칩 4개.
// 누를 때마다 켜고 끄고, 여러 개 고를 수 있다. 고른 칩은 늘 정해진 순서로 돌려준다
export function EmotionChipPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: Emotion[];
  onChange: (next: Emotion[]) => void;
  disabled?: boolean;
}) {
  function toggle(key: Emotion) {
    const next = value.includes(key) ? value.filter((k) => k !== key) : [...value, key];
    onChange(normalizeEmotions(next));
  }

  return (
    <fieldset className="flex flex-col gap-2" disabled={disabled}>
      <legend className="mb-2 text-sub text-text-sub">감정</legend>
      <div className="flex flex-wrap gap-2">
        {EMOTIONS.map((e) => (
          <ChipToggle key={e.key} active={value.includes(e.key)} onClick={() => toggle(e.key)}>
            {e.label}
          </ChipToggle>
        ))}
      </div>
    </fieldset>
  );
}

// 켜고 끄는 칩 모양. 서재 상태 칩과 같은 모양(선택됨 primary 바탕 + 흰 글자, 선택 안 됨 surface + border), 높이 44px
// 버튼(칩 고르기)과 링크(서재 '기록' 쪽 칩 걸러보기)가 함께 쓴다
export function chipToggleClass(active: boolean) {
  return cn(
    "inline-flex h-11 shrink-0 items-center rounded-full border px-4 text-body whitespace-nowrap transition-colors disabled:opacity-50",
    active
      ? "border-primary bg-primary font-bold text-surface active:bg-primary/80"
      : "border-border bg-surface text-text active:bg-track"
  );
}

// 켜고 끄는 칩 버튼 하나
export function ChipToggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={chipToggleClass(active)}
    >
      {children}
    </button>
  );
}
