"use client";

import { useState } from "react";
import { CheckIcon, ChevronDownIcon, Loader2Icon } from "lucide-react";
import { cn } from "cn";
import { toast } from "sonner";

import { BottomSheet } from "@/components/bottom-sheet";

import { STATUSES, formatMonthDay } from "@/app/library/book-info";
import type { BookStatus } from "@/app/library/my-books";

import { changeBookStatus } from "./actions";

// '완독'은 별점·한줄평과 함께 '완독 처리'에서 바꾸므로 여기서는 뺀다
const OPTIONS = STATUSES.filter((s) => s.value !== "done");

// 상태 배지("읽는 중 · 12월 13일 시작"). 누르면 바텀 시트에서 상태를 고른다
export function StatusPicker({
  bookId,
  status,
  startedAt,
  finishedAt,
}: {
  bookId: string;
  status: BookStatus;
  startedAt: string | null;
  finishedAt: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState<BookStatus | null>(null);

  const label = STATUSES.find((s) => s.value === status)!.label;
  const date =
    status === "reading" && startedAt
      ? ` · ${formatMonthDay(startedAt)} 시작`
      : status === "done" && finishedAt
        ? ` · ${formatMonthDay(finishedAt)} 완독`
        : "";

  async function choose(next: BookStatus) {
    if (next === status) {
      setOpen(false);
      return;
    }
    setSaving(next);
    const result = await changeBookStatus(bookId, next);
    setSaving(null);

    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    const nextLabel = STATUSES.find((s) => s.value === next)!.label;
    toast.success(`'${nextLabel}'으로 바꿨어요`);
    setOpen(false);
  }

  return (
    <BottomSheet
      open={open}
      // 저장하는 동안에는 닫히지 않게
      onOpenChange={(next) => saving === null && setOpen(next)}
      title="상태 바꾸기"
      trigger={
        <button
          type="button"
          aria-label={`상태: ${label}${date}. 눌러서 바꾸기`}
          className="group -my-1.5 flex h-11 items-center self-start"
        >
          <span className="flex items-center gap-1 rounded-full bg-accent-bg px-3 py-1 text-sub text-accent-text group-active:opacity-80">
            {label}
            {date}
            <ChevronDownIcon className="size-4" aria-hidden />
          </span>
        </button>
      }
    >
      <ul className="-mx-2 flex flex-col">
        {OPTIONS.map((s) => {
          const current = s.value === status;
          return (
            <li key={s.value}>
              <button
                type="button"
                aria-pressed={current}
                disabled={saving !== null}
                onClick={() => choose(s.value)}
                className={cn(
                  "flex h-12 w-full items-center justify-between rounded-lg px-2 text-body active:bg-track disabled:opacity-50",
                  current ? "font-bold text-primary" : "text-text"
                )}
              >
                {s.label}
                {saving === s.value ? (
                  <Loader2Icon className="size-5 animate-spin" aria-label="바꾸는 중" />
                ) : (
                  current && <CheckIcon className="size-5" aria-hidden />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-sub text-text-sub">완독은 다 읽은 뒤 &apos;완독 처리&apos;에서 바꿀 수 있어요.</p>
    </BottomSheet>
  );
}
