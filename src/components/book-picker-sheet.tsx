"use client";

import { BookIcon, CheckIcon } from "lucide-react";
import { cn } from "cn";

import { BookCover } from "@/components/book-cover";
import { BottomSheet } from "@/components/bottom-sheet";
import { STATUSES } from "@/app/library/book-info";
import type { BookStatus } from "@/app/library/my-books";

export type PickerBook = {
  id: string;
  title: string;
  authors: string[];
  thumbnailUrl: string | null;
  status: BookStatus;
};

// 책 고르기 시트 (UI.md 5장, PRD F23): 바텀 시트 안 서재 책 목록. 고르면 시트가 닫힌다.
// 기록 추가 "기록할 책"과 AI 대화 "대화할 책"이 함께 쓴다.
// allLabel을 주면 맨 위에 그 줄(AI 대화 "전체 책")이 생기고, 그 줄을 고르면 onPick(null)
export function BookPickerSheet({
  open,
  onOpenChange,
  title,
  trigger,
  books,
  selectedId,
  onPick,
  allLabel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  trigger: React.ReactElement;
  books: PickerBook[];
  /** 지금 고른 책 id. allLabel 줄을 골랐으면 null */
  selectedId: string | null;
  onPick: (id: string | null) => void;
  allLabel?: string;
}) {
  function pick(id: string | null) {
    onPick(id);
    onOpenChange(false);
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={title} trigger={trigger}>
      <ul className="-mx-5 flex max-h-[60dvh] flex-col overflow-y-auto">
        {allLabel && (
          <li>
            <PickerRow selected={selectedId === null} onClick={() => pick(null)} title={allLabel}>
              <div className="flex h-18.5 w-13 shrink-0 items-center justify-center bg-track" aria-hidden>
                <BookIcon className="size-6 text-text-sub" />
              </div>
            </PickerRow>
          </li>
        )}
        {books.map((b) => {
          const status = STATUSES.find((s) => s.value === b.status)?.label;
          return (
            <li key={b.id}>
              <PickerRow
                selected={b.id === selectedId}
                onClick={() => pick(b.id)}
                title={b.title}
                sub={[status, b.authors.join(", ")].filter(Boolean).join(" · ")}
              >
                <BookCover src={b.thumbnailUrl} title={b.title} width={52} height={74} className="h-18.5 w-13" />
              </PickerRow>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}

function PickerRow({
  selected,
  onClick,
  title,
  sub,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  sub?: string;
  /** 표지 자리 */
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={selected ? true : undefined}
      className="flex w-full items-center gap-3 px-5 py-2 text-left active:bg-track"
    >
      {children}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={cn("line-clamp-2 text-body", selected && "font-bold text-primary")}>{title}</p>
        {sub && <p className="line-clamp-1 text-sub text-text-sub">{sub}</p>}
      </div>
      {selected && <CheckIcon className="size-5 shrink-0 text-primary" aria-label="선택됨" />}
    </button>
  );
}
