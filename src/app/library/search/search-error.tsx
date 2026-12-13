"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { ErrorState } from "@/components/screen-states";

// 책 검색 실패: 쉬운 이유 + [다시 시도]. 검색창은 그대로 두고 결과 자리만 바뀐다
export function SearchError() {
  const router = useRouter();
  const [retrying, startTransition] = useTransition();

  return (
    <ErrorState
      message="책 검색이 잠시 안 돼요. 잠시 후 다시 시도해 주세요."
      onRetry={() => startTransition(() => router.refresh())}
      retrying={retrying}
    />
  );
}
