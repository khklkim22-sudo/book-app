"use client";

import { useRouter } from "next/navigation";

// 기록 추가의 [취소]: 들어오기 전 화면으로 돌아간다 (DECISIONS.md 2026-12-13)
// 주소를 직접 입력해 들어와서 돌아갈 화면이 없으면 fallback(책 상세 또는 홈)으로 간다
export function useCancel(fallback: string) {
  const router = useRouter();
  return () => {
    if (window.history.length > 1) router.back();
    else router.replace(fallback);
  };
}
