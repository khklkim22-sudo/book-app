"use client";

import { ErrorState } from "@/components/screen-states";
import { BackTopBar } from "@/components/top-bar";

import { useCancel } from "@/app/notes/new/use-cancel";

// 문장 카드 화면을 불러오다 오류가 나면: 쉬운 이유 + [다시 시도]. "‹ 뒤로"로 들어온 화면(기록 수정)에 돌아갈 수 있다
export default function SentenceCardError({ retry }: { error: unknown; retry: () => void }) {
  const back = useCancel("/library?view=notes");
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <BackTopBar backLabel="뒤로" title="문장 카드" onBack={back} />
      <ErrorState message="기록을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요." onRetry={retry} />
    </main>
  );
}
