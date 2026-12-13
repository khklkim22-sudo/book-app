import type { BookStatus, MyBook } from "./my-books";

// 상태 칩 순서와 이름 (PRD F2)
export const STATUSES: { value: BookStatus; label: string; empty: string }[] = [
  { value: "want", label: "읽고 싶은", empty: "읽고 싶은 책이 없어요" },
  { value: "reading", label: "읽는 중", empty: "읽는 중인 책이 없어요" },
  { value: "done", label: "완독", empty: "완독한 책이 없어요" },
  { value: "stopped", label: "중단", empty: "중단한 책이 없어요" },
];

// 진행률 = 읽은 페이지 ÷ 전체 쪽수 (정수 %, 내림). 전체 쪽수를 모르면 null
export function progressPercent(book: Pick<MyBook, "currentPage" | "totalPages">): number | null {
  if (!book.totalPages) return null;
  return Math.min(100, Math.floor((book.currentPage / book.totalPages) * 100));
}

// "2026-12-09" → "12월 9일"
export function formatMonthDay(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${m}월 ${d}일`;
}
