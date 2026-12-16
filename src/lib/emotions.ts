// 감정 칩 (PRD F6, UI.md 감정 칩). 칩 이름·순서·색은 여기 한곳에서만 정한다.
// 값(key)은 DB notes.emotions에 저장되는 글자이고, 마이그레이션의 허용 값과 같아야 한다.

export const EMOTIONS = [
  // textClassName: 글자색만. 바탕이 accent-bg인 회고 카드(F15)에서는 칩 바탕을 흰색으로 두고 글자색만 쓴다
  { key: "empathy", label: "공감", className: "bg-chip-empathy-bg text-chip-empathy-text", textClassName: "text-chip-empathy-text" },
  { key: "question", label: "의문", className: "bg-chip-question-bg text-chip-question-text", textClassName: "text-chip-question-text" },
  { key: "apply", label: "적용해볼 것", className: "bg-chip-apply-bg text-chip-apply-text", textClassName: "text-chip-apply-text" },
  // 다시 읽기는 새 색 없이 회색(UI.md)
  { key: "reread", label: "다시 읽기", className: "bg-track text-text-sub", textClassName: "text-text-sub" },
] as const;

export type Emotion = (typeof EMOTIONS)[number]["key"];

const EMOTION_KEYS: readonly string[] = EMOTIONS.map((e) => e.key);

export function isEmotion(value: unknown): value is Emotion {
  return typeof value === "string" && EMOTION_KEYS.includes(value);
}

// 아무 값 목록을 받아 허용된 칩만, 중복 없이, 정해진 순서(공감 → 의문 → 적용해볼 것 → 다시 읽기)로 돌려준다
export function normalizeEmotions(values: readonly unknown[] | null | undefined): Emotion[] {
  const picked = new Set((values ?? []).filter(isEmotion));
  return EMOTIONS.map((e) => e.key).filter((key) => picked.has(key));
}
