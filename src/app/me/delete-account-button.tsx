"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";

import { deleteAccount } from "./actions";
import { callAction } from "@/lib/call-action";

// UI.md 6장 계정 삭제(테두리 보조 버튼 + danger 글자) → 확인창(취소 / 삭제)
export function DeleteAccountButton() {
  return (
    <ConfirmDialog
      trigger={
        <Button variant="danger-outline" className="w-full">
          계정 삭제
        </Button>
      }
      title="계정을 삭제할까요?"
      description="서재와 기록이 모두 지워지고 되돌릴 수 없어요."
      confirmLabel="삭제"
      onConfirm={async () => {
        // 성공하면 서버가 /login으로 보낸다. 여기로 결과가 오면 실패한 것
        const result = await callAction(deleteAccount());
        if (result?.error) toast.error(result.error);
      }}
    />
  );
}
