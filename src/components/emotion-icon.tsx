import { CircleHelpIcon, HeartIcon, LightbulbIcon, RotateCcwIcon, type LucideIcon } from "lucide-react";
import { cn } from "cn";

import type { Emotion } from "@/lib/emotions";

// 감정 칩 아이콘 (PRD F6, UI.md 칩 '감정 칩 아이콘'). 선형 아이콘(lucide), 글자와 함께만 쓴다(아이콘만 두지 않음).
// 서버 화면(서재 '기록' 쪽)에서도 쓰므로 "use client" 없이 둔다
const ICONS: Record<Emotion, LucideIcon> = {
  empathy: HeartIcon, // 공감
  question: CircleHelpIcon, // 의문
  apply: LightbulbIcon, // 적용해볼 것
  reread: RotateCcwIcon, // 다시 읽기
};

/** 고르기·걸러보기 칩(44px)은 16px(size-4), 기록 카드 칩(24px)은 12px(size-3) */
export function EmotionIcon({ emotion, className }: { emotion: Emotion; className?: string }) {
  const Icon = ICONS[emotion];
  return <Icon aria-hidden className={cn("shrink-0", className)} />;
}
