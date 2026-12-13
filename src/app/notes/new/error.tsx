"use client";

import { ErrorState } from "@/components/screen-states";
import { ModalTopBar } from "@/components/top-bar";

import { useCancel } from "./use-cancel";

// 기록 추가 화면을 불러오다 오류가 나면: 쉬운 이유 + [다시 시도]. [취소]로 이전 화면에 돌아갈 수 있다
export default function NewNoteError({ retry }: { error: unknown; retry: () => void }) {
  const cancel = useCancel("/");
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <ModalTopBar title="기록 추가" onCancel={cancel} onSave={() => {}} saveDisabled />
      <ErrorState
        message="책 목록을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요."
        onRetry={retry}
      />
    </main>
  );
}
