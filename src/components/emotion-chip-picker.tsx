"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "cn";

import { EmotionIcon } from "@/components/emotion-icon";
import { EMOTIONS, normalizeEmotions, type Emotion } from "@/lib/emotions";

const BUBBLE_MS = 1500;

// 감정 고르기 (PRD F6, UI.md 칩 '감정 고르기'): '내 생각' 입력 박스 안 아래쪽 줄에 놓는다.
// 아이콘만 있는 버튼 4개(44×44)를 왼쪽부터. 누를 때마다 켜고 끄고, 여러 개 고를 수 있다.
// 누르면 아이콘 위에 이름 말풍선이 1.5초 보인다(컴퓨터에서는 마우스를 올려도). 화면 읽기 프로그램에는 이름(aria-label)
export function EmotionChipPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: Emotion[];
  onChange: (next: Emotion[]) => void;
  disabled?: boolean;
}) {
  const [bubble, setBubble] = useState<Emotion | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function toggle(key: Emotion) {
    const next = value.includes(key) ? value.filter((k) => k !== key) : [...value, key];
    onChange(normalizeEmotions(next));
    setBubble(key);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setBubble(null), BUBBLE_MS);
  }

  return (
    <fieldset className="flex items-center gap-1 border-t border-border px-1" disabled={disabled}>
      {/* 보이는 이름은 없음(사용자 결정). 화면 읽기 프로그램에만 "감정" */}
      <legend className="sr-only">감정</legend>
      {EMOTIONS.map((e) => {
        const active = value.includes(e.key);
        return (
          <span key={e.key} className="group/emotion relative">
            <button
              type="button"
              aria-pressed={active}
              aria-label={e.label}
              onClick={() => toggle(e.key)}
              className={cn(
                "flex size-11 items-center justify-center rounded-full transition-colors disabled:opacity-50",
                active ? "bg-primary text-surface active:bg-primary/80" : "text-text-sub active:bg-track"
              )}
            >
              <EmotionIcon emotion={e.key} className="size-5" />
            </button>
            {/* 이름 말풍선: 아이콘 위 4px, 글자색 바탕 + 흰 글자(sub) */}
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded-lg bg-text px-2 py-1 text-sub whitespace-nowrap text-surface transition-opacity",
                bubble === e.key ? "opacity-100" : "opacity-0 group-hover/emotion:opacity-100"
              )}
            >
              {e.label}
            </span>
          </span>
        );
      })}
    </fieldset>
  );
}
