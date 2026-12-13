"use client";

import { useState } from "react";
import { toast } from "sonner";

import { BottomSheet } from "@/components/bottom-sheet";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";

import { recordPages } from "./actions";
import { checkPages, type PagesErrors } from "./pages";
import { callAction } from "@/lib/call-action";

// [읽은 페이지 기록] 버튼 + 바텀 시트(읽은 페이지, 전체 쪽수 입력)
// 전체 쪽수는 처음 기록 때 입력하고(PRD Q4), 이후에는 채워진 채로 보여 고칠 수도 있다
export function PageRecorder({
  bookId,
  currentPage,
  totalPages,
}: {
  bookId: string;
  currentPage: number;
  totalPages: number | null;
}) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [total, setTotal] = useState("");
  const [errors, setErrors] = useState<PagesErrors>({});
  const [saving, setSaving] = useState(false);

  // 시트를 열 때마다 지금 저장된 값으로 채운다
  function changeOpen(next: boolean) {
    if (saving) return; // 저장하는 동안에는 닫히지 않게
    if (next) {
      setCurrent(totalPages ? String(currentPage) : "");
      setTotal(totalPages ? String(totalPages) : "");
      setErrors({});
    }
    setOpen(next);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const check = checkPages(current, total);
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    const result = await callAction(recordPages(bookId, current, total));
    setSaving(false);

    if ("error" in result) {
      if (result.fieldErrors) setErrors(result.fieldErrors);
      else toast.error(result.error);
      return;
    }
    toast.success("읽은 페이지를 저장했어요");
    setOpen(false);
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={changeOpen}
      title="읽은 페이지 기록"
      trigger={<Button variant="secondary">읽은 페이지 기록</Button>}
    >
      <form onSubmit={save} noValidate className="flex flex-col gap-4">
        <TextField
          label="읽은 페이지"
          inputMode="numeric"
          enterKeyHint="next"
          placeholder="예: 152"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          error={errors.currentPage}
          autoFocus
        />
        <TextField
          label="전체 쪽수"
          inputMode="numeric"
          enterKeyHint="done"
          placeholder="예: 280"
          value={total}
          onChange={(e) => setTotal(e.target.value)}
          error={errors.totalPages}
        />
        <Button type="submit" variant="primary" loading={saving}>
          저장
        </Button>
      </form>
    </BottomSheet>
  );
}
