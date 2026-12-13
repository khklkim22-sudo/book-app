"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";

import { deleteNote } from "./actions";
import { callAction } from "@/lib/call-action";

// 기록 수정 화면 맨 아래 "기록 삭제"(danger) → 확인창(취소 / 삭제) → 들어온 화면으로 + 토스트 (PRD F4, UI.md 6장)
export function DeleteNoteButton({
  noteId,
  returnHref,
  disabled,
}: {
  noteId: string;
  returnHref: string;
  disabled?: boolean;
}) {
  const router = useRouter();

  return (
    <ConfirmDialog
      trigger={
        <Button variant="danger" size="text" className="self-center" disabled={disabled}>
          기록 삭제
        </Button>
      }
      title="이 기록을 삭제할까요?"
      description="삭제한 기록은 되돌릴 수 없어요."
      confirmLabel="삭제"
      onConfirm={async () => {
        const result = await callAction(deleteNote(noteId));
        if ("error" in result) {
          toast.error(result.error);
          return;
        }
        toast.success("기록을 삭제했어요");
        // replace: 뒤로가기를 눌러도 지운 기록의 수정 화면으로 돌아오지 않게
        router.replace(returnHref);
      }}
    />
  );
}
