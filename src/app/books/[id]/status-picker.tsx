"use client";

import { useState } from "react";
import { CheckIcon, ChevronDownIcon, Loader2Icon } from "lucide-react";
import { cn } from "cn";
import { toast } from "sonner";

import { BottomSheet } from "@/components/bottom-sheet";
import { StarRating } from "@/components/star-rating";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";

import { STATUSES, formatMonthDay } from "@/app/library/book-info";
import type { BookStatus } from "@/app/library/my-books";

import { changeBookStatus, finishBook } from "./actions";
import { REVIEW_MAX, checkFinish, type FinishErrors } from "./finish";
import { callAction } from "@/lib/call-action";

// 상태 배지("읽는 중 · 12월 13일 시작"). 누르면 바텀 시트에서 상태를 고른다
// '완독'을 고르면 같은 시트가 완독 처리(별점·한줄평)로 바뀐다 (PRD Q7)
export function StatusPicker({
  bookId,
  status,
  startedAt,
  finishedAt,
  rating,
  oneLineReview,
}: {
  bookId: string;
  status: BookStatus;
  startedAt: string | null;
  finishedAt: string | null;
  rating: number | null;
  oneLineReview: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"status" | "finish">("status");
  const [saving, setSaving] = useState<BookStatus | null>(null);

  // 완독 처리 입력값
  const [stars, setStars] = useState<number | null>(null);
  const [review, setReview] = useState("");
  const [errors, setErrors] = useState<FinishErrors>({});

  const label = STATUSES.find((s) => s.value === status)!.label;
  const date =
    status === "reading" && startedAt
      ? ` · ${formatMonthDay(startedAt)} 시작`
      : status === "done" && finishedAt
        ? ` · ${formatMonthDay(finishedAt)} 완독`
        : "";

  function changeOpen(next: boolean) {
    if (saving !== null) return; // 저장하는 동안에는 닫히지 않게
    if (next) setStep("status"); // 열 때는 항상 상태 목록부터
    setOpen(next);
  }

  // 완독 처리로 넘어간다. 이미 완독한 책이면 저장된 별점·한줄평을 채워서 고칠 수 있게
  function goFinish() {
    setStars(status === "done" ? rating : null);
    setReview(status === "done" ? (oneLineReview ?? "") : "");
    setErrors({});
    setStep("finish");
  }

  async function choose(next: BookStatus) {
    if (next === "done") {
      goFinish();
      return;
    }
    if (next === status) {
      setOpen(false);
      return;
    }
    setSaving(next);
    const result = await callAction(changeBookStatus(bookId, next));
    setSaving(null);

    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    const nextLabel = STATUSES.find((s) => s.value === next)!.label;
    toast.success(`'${nextLabel}'으로 바꿨어요`);
    setOpen(false);
  }

  async function saveFinish(e: React.FormEvent) {
    e.preventDefault();
    const check = checkFinish(stars, review);
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSaving("done");
    const result = await callAction(finishBook(bookId, stars, review));
    setSaving(null);

    if ("error" in result) {
      if (result.fieldErrors) setErrors(result.fieldErrors);
      else toast.error(result.error);
      return;
    }
    toast.success(status === "done" ? "별점·한줄평을 고쳤어요" : "완독했어요");
    setOpen(false);
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={changeOpen}
      title={step === "status" ? "상태 바꾸기" : "완독 처리"}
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
      {step === "status" ? (
        <ul className="-mx-2 flex flex-col">
          {STATUSES.map((s) => {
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
      ) : (
        <form onSubmit={saveFinish} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-sub font-medium text-text">별점</p>
            <StarRating
              value={stars}
              onChange={(n) => {
                setStars(n);
                setErrors((prev) => ({ ...prev, rating: undefined }));
              }}
              disabled={saving !== null}
              invalid={!!errors.rating}
              describedBy={errors.rating ? "finish-rating-error" : undefined}
            />
            {errors.rating && (
              <p id="finish-rating-error" className="text-sub text-danger">
                {errors.rating}
              </p>
            )}
          </div>
          <TextField
            label="한줄평 (선택)"
            placeholder="이 책을 한 줄로 남겨 보세요"
            enterKeyHint="done"
            maxLength={REVIEW_MAX}
            showCount
            value={review}
            onChange={(e) => setReview(e.target.value)}
            error={errors.review}
            disabled={saving !== null}
          />
          <Button type="submit" variant="primary" loading={saving === "done"}>
            완독 저장
          </Button>
        </form>
      )}
    </BottomSheet>
  );
}
