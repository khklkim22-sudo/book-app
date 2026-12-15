"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { ErrorState } from "@/components/screen-states";

// "뜻이 비슷한 기록" 실패 (PRD F10): 쉬운 이유 + [다시 시도]. 위 글자 일치 결과는 그대로 보인다
export function SimilarNotesError() {
  const router = useRouter();
  const [retrying, startTransition] = useTransition();

  return (
    <ErrorState
      title="뜻이 비슷한 기록을 불러오지 못했어요"
      message="잠시 후 다시 시도해 주세요."
      onRetry={() => startTransition(() => router.refresh())}
      retrying={retrying}
      className="py-4"
    />
  );
}
