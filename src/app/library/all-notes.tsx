import Link from "next/link";
import { NotebookPenIcon } from "lucide-react";

import { Card } from "@/components/card";
import { NoteCard } from "@/components/note-card";
import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";

import { getMyBooks } from "./my-books";
import { getMyNotes } from "./my-notes";

// 제목 옆 "기록 N개" (서재 '기록' 쪽)
export async function NoteCount() {
  const notes = await getMyNotes();
  return <p className="text-body text-text-sub">기록 {notes.length}개</p>;
}

// 서재 '기록' 쪽: 모든 책의 기록 카드를 날짜순으로 (PRD F4 날짜순 목록, UI.md 6장)
// 카드 위 책 제목을 누르면 책 상세로. 거기서 "‹ 서재"를 누르면 다시 '기록' 쪽으로 돌아온다(?from=notes)
export async function AllNotes() {
  const [notes, books] = await Promise.all([getMyNotes(), getMyBooks()]);

  if (notes.length === 0) {
    // 서재에 책이 없으면 기록을 남길 수 없으니(기록은 항상 책에 붙음) 책 검색부터
    return books.length === 0 ? (
      <EmptyState
        icon={NotebookPenIcon}
        title="아직 남긴 기록이 없어요"
        description="먼저 읽고 있는 책을 서재에 담아 보세요."
        action={
          <Link href="/library/search" className={buttonVariants({ variant: "primary" })}>
            책 검색
          </Link>
        }
      />
    ) : (
      <EmptyState
        icon={NotebookPenIcon}
        title="아직 남긴 기록이 없어요"
        description="마음에 남은 문장이나 생각을 남겨 보세요."
        action={
          <Link href="/notes/new" className={buttonVariants({ variant: "primary" })}>
            밑줄·메모 추가
          </Link>
        }
      />
    );
  }

  return (
    <ul aria-label="모든 기록" className="flex flex-col gap-4">
      {notes.map((note) => (
        <li key={note.id}>
          <NoteCard note={note} book={{ title: note.book.title, href: `/books/${note.book.id}?from=notes` }} />
        </li>
      ))}
    </ul>
  );
}

// 불러오는 동안: 기록 카드 3개 모양의 회색 자리표시
export function AllNotesSkeleton() {
  return (
    <LoadingState className="flex flex-col gap-4">
      {[0, 1, 2].map((i) => (
        <Card key={i} className="flex flex-col gap-3">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-4 w-1/3" />
        </Card>
      ))}
    </LoadingState>
  );
}
