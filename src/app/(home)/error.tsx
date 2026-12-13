"use client";

import { BottomTab } from "@/components/bottom-tab";
import { ErrorState } from "@/components/screen-states";

// 홈에서 오류가 나면: 쉬운 이유 + [다시 시도]. (home) 폴더 안이라 다른 화면에는 적용되지 않는다
export default function HomeError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <h1 className="text-title">오늘도 한 줄 남겨볼까요?</h1>
      <ErrorState onRetry={retry} />
      <BottomTab />
    </main>
  );
}
