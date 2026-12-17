import { cn } from "cn";

// 켜고 끄는 칩 모양. 서재 상태 칩과 같은 모양(선택됨 primary 바탕 + 흰 글자, 선택 안 됨 surface + border), 높이 44px
// 버튼(칩 고르기, AI 대화 추천 질문)과 링크(서재 '기록' 쪽 칩 걸러보기)가 함께 쓴다.
// 서버 화면(서재 '기록' 쪽)에서도 부르므로 "use client" 파일이 아닌 여기에 둔다
export function chipToggleClass(active: boolean) {
  return cn(
    "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-body whitespace-nowrap transition-colors disabled:opacity-50",
    active
      ? "border-primary bg-primary font-bold text-surface active:bg-primary/80"
      : "border-border bg-surface text-text active:bg-track"
  );
}
