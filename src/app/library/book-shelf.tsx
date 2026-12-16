"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";

import { BookCover } from "@/components/book-cover";
import { ProgressBar } from "@/components/progress-bar";

import { STATUSES, progressPercent } from "./book-info";
import type { BookStatus, ShelfBook as ShelfBookData } from "./my-books";

// 상태 칩 4개 + 고른 상태의 책 그리드(3열). 처음에는 '읽는 중'이 골라져 있다
export function BookShelf({ books }: { books: ShelfBookData[] }) {
  const [selected, setSelected] = useState<BookStatus>("reading");
  const shown = books.filter((b) => b.status === selected);
  const current = STATUSES.find((s) => s.value === selected)!;

  return (
    <section aria-label="상태별 책" className="flex flex-col gap-4">
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5">
        {STATUSES.map((s) => {
          const count = books.filter((b) => b.status === s.value).length;
          const active = s.value === selected;
          return (
            <button
              key={s.value}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(s.value)}
              className={cn(
                "h-11 shrink-0 rounded-full border px-4 text-body whitespace-nowrap transition-colors",
                active
                  ? "border-primary bg-primary font-bold text-surface active:bg-primary/80"
                  : "border-border bg-surface text-text active:bg-track"
              )}
            >
              {s.label} {count}
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="py-8 text-center text-body text-text-sub">{current.empty}</p>
      ) : (
        <ul className="grid grid-cols-3 gap-x-3 gap-y-5">
          {shown.map((book) => (
            <li key={book.id}>
              <ShelfBook book={book} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// UI.md 5장 책 표지(그리드형): 2:3 표지 / 진행 막대 / 제목 / "54% · 밑줄 9" (PRD F13)
function ShelfBook({ book }: { book: ShelfBookData }) {
  const percent = progressPercent(book);
  const progress = percent !== null ? `${percent}%` : book.status === "done" ? "완독" : "쪽수 입력 전";
  const caption = `${progress} · 밑줄 ${book.noteCount}`;
  const barValue = percent ?? (book.status === "done" ? 100 : 0);

  return (
    // 누르는 동안 track 배경(PRD F14, UI.md 4장). 바깥으로 4px 넓혀 배경이 표지에 딱 붙지 않게(-m-1 p-1, 자리는 그대로)
    <Link href={`/books/${book.id}`} className="-m-1 flex flex-col gap-2 rounded-lg p-1 active:bg-track">
      <BookCover src={book.thumbnailUrl} title={book.title} width={128} height={192} className="aspect-[2/3] h-auto w-full" />
      <ProgressBar value={barValue} label={`${book.title} 진행률`} />
      <div className="flex flex-col gap-1">
        <p className="line-clamp-2 text-sub font-bold">{book.title}</p>
        <p className="text-sub text-text-sub">{caption}</p>
      </div>
    </Link>
  );
}
