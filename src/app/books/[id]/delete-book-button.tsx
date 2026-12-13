"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";

import { deleteBook } from "./actions";
import { callAction } from "@/lib/call-action";

// 책 상세 맨 아래 "서재에서 삭제"(danger) → 확인창(취소 / 삭제) → 서재로 (UI.md 6장)
export function DeleteBookButton({ bookId }: { bookId: string }) {
  const router = useRouter();

  return (
    <ConfirmDialog
      trigger={
        <Button variant="danger" size="text" className="self-center">
          서재에서 삭제
        </Button>
      }
      title="이 책을 삭제할까요?"
      description="이 책의 기록도 함께 지워지고 되돌릴 수 없어요."
      confirmLabel="삭제"
      onConfirm={async () => {
        const result = await callAction(deleteBook(bookId));
        if ("error" in result) {
          toast.error(result.error);
          return;
        }
        toast.success("서재에서 삭제했어요");
        router.replace("/library");
      }}
    />
  );
}
