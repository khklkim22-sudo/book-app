"use client";

import { BottomTab } from "@/components/bottom-tab";
import { ErrorState } from "@/components/screen-states";
import { BackTopBar } from "@/components/top-bar";

// 책 상세를 불러오다 오류가 나면: 쉬운 이유 + [다시 시도]
export default function BookError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <BackTopBar backHref="/library" backLabel="서재" />
      <ErrorState message="책 정보를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요." onRetry={retry} />
      <BottomTab />
    </main>
  );
}
