"use client";

import { chipToggleClass } from "@/components/chip-toggle-class";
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
