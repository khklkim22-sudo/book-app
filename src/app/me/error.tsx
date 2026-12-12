"use client";

import { BottomTab } from "@/components/bottom-tab";
import { ErrorState } from "@/components/screen-states";

// /me 화면에서 오류가 나면: 쉬운 이유 + [다시 시도]
export default function MeError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <h1 className="text-title">내 정보</h1>
      <ErrorState onRetry={retry} />
      <BottomTab />
    </main>
  );
}
