"use client";

import { useState } from "react";
import Link from "next/link";

import { BookCover } from "@/components/book-cover";
import { Card } from "@/components/card";
import { SortToggle } from "@/components/sort-toggle";
import { StarDisplay } from "@/components/star-rating";

import { formatMonthDay } from "./book-info";
import type { MyBook } from "./my-books";

type SortOrder = "rating" | "date";

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "rating", label: "별점순" },
  { value: "date", label: "날짜순" },
];

// 날짜순: 최근에 완독한 책부터
function byDate(a: MyBook, b: MyBook) {
  return (b.finishedAt ?? "").localeCompare(a.finishedAt ?? "");
}

// 별점순: 별점 높은 책부터, 같으면 최근 완독 먼저, 별점 없는 책은 맨 아래 (PRD F13)
function byRating(a: MyBook, b: MyBook) {
  if (a.rating === null && b.rating === null) return byDate(a, b);
  if (a.rating === null) return 1;
  if (b.rating === null) return -1;
  return b.rating - a.rating || byDate(a, b);
}

// 서재 "최근 완독": 완독 날짜 최신 5권(서버에서 골라 옴) + "별점순 · 날짜순" (PRD F13, UI.md 5장 '정렬 선택')
// 별점순은 이 5권 안에서만 순서를 바꾼다. 처음엔 날짜순, 2권 이상일 때만 정렬 선택을 보여 준다
export function RecentFinished({ books }: { books: MyBook[] }) {
  const [order, setOrder] = useState<SortOrder>("date");
  const sorted = [...books].sort(order === "rating" ? byRating : byDate);

  return (
    <section aria-labelledby="recent-finished" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="recent-finished" className="text-subtitle">
          최근 완독
        </h2>
        {books.length > 1 && (
          <SortToggle label="최근 완독 정렬" options={SORT_OPTIONS} value={order} onChange={setOrder} />
        )}
      </div>
      {books.length === 0 ? (
        <p className="text-body text-text-sub">다 읽은 책이 여기에 모여요.</p>
      ) : (
        <Card className="p-0">
          <ul className="divide-y divide-border">
            {sorted.map((book) => (
              <li key={book.id}>
                <Link href={`/books/${book.id}`} className="flex items-center gap-3 px-4 py-3 active:bg-track">
                  <BookCover src={book.thumbnailUrl} title={book.title} width={52} height={74} className="h-18.5 w-13" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="line-clamp-2 text-body font-bold">{book.title}</p>
                    {book.authors.length > 0 && (
                      <p className="line-clamp-1 text-sub text-text-sub">{book.authors.join(", ")}</p>
                    )}
                    {book.finishedAt && (
                      <p className="flex items-center gap-2 text-sub text-text-sub">
                        {formatMonthDay(book.finishedAt)} 완독
                        {book.rating !== null && <StarDisplay value={book.rating} />}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  );
}
