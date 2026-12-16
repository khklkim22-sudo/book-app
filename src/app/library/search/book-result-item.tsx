"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { BookCover } from "@/components/book-cover";
import { Button } from "@/components/ui/button";
import type { BookSearchResult } from "@/lib/kakao-books";

import { addBookToLibrary } from "./actions";
import { callAction } from "@/lib/call-action";
import { advanceTour } from "@/components/tour/tour-store";

// 검색 결과 한 줄: 표지 52×74 / 제목 / 저자 · 출판사 / [담기] 또는 "서재에 있음"
export function BookResultItem({ book, inLibrary }: { book: BookSearchResult; inLibrary: boolean }) {
  const [added, setAdded] = useState(inLibrary);
  const [pending, startTransition] = useTransition();

  const meta = [book.authors.join(", "), book.publisher].filter(Boolean).join(" · ");

  function add() {
    startTransition(async () => {
      const result = await callAction(addBookToLibrary(book));
      if ("error" in result) {
        toast.error(result.error);
        return;
      }
      setAdded(true);
      // 따라 하기 3단계(PRD F20): 어떤 책이든 담으면(이미 있던 책이어도) 다음 단계로
      advanceTour(3, 4);
      if (result.status === "added") toast.success("서재에 담았어요");
      else toast("이미 서재에 있는 책이에요");
    });
  }

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <BookCover src={book.thumbnailUrl} title={book.title} width={52} height={74} className="h-18.5 w-13" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="line-clamp-2 text-body font-bold">{book.title}</p>
        {meta && <p className="line-clamp-1 text-sub text-text-sub">{meta}</p>}
      </div>
      {added ? (
        <span className="shrink-0 rounded-lg bg-accent-bg px-2 py-1 text-sub text-accent-text">서재에 있음</span>
      ) : (
        <Button
          variant="text"
          size="text"
          className="-mr-2 font-bold text-primary"
          onClick={add}
          loading={pending}
          aria-label={`${book.title} 서재에 담기`}
          data-tour="add-book"
        >
          담기
        </Button>
      )}
    </li>
  );
}
