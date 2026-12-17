"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { callAction } from "@/lib/call-action";

import { resetRecords } from "./actions";

// 기록 초기화(PRD F22, UI.md 6장 내 정보): 맨 아래 테두리 보조 버튼 + danger 글자 → 확인창(취소 / 초기화).
// 계정은 그대로, 서재의 책과 기록만 모두 지운다. 끝나면 이 화면에 머물고 숫자를 새로 고친다
export function ResetRecordsButton() {
  const router = useRouter();
  return (
    <ConfirmDialog
      trigger={
        <Button variant="danger-outline" className="w-full">
          기록 초기화
        </Button>
      }
      title="기록을 초기화할까요?"
      description="서재의 모든 책과 기록이 지워지고 되돌릴 수 없어요. 백업 파일을 먼저 내려받아 두면 되살릴 수 있어요."
      confirmLabel="초기화"
      onConfirm={async () => {
        const result = await callAction(resetRecords());
        if ("error" in result) {
          toast.error(result.error);
          return;
        }
        toast.success("기록을 초기화했어요");
        router.refresh();
      }}
    />
  );
}
