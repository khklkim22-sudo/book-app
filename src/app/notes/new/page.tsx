import type { Metadata } from "next";
import { Suspense } from "react";

import { LoadingState, Skeleton } from "@/components/screen-states";

import { NoteForm } from "./note-form";
import { getNoteBooks } from "./note-books";

export const metadata: Metadata = { title: "기록 추가 · 독서 기록" };

// 기록 추가(/notes/new): 하단 탭 없음, 하단 고정 [기록 저장] (UI.md 5·6장)
// 책 상세의 [밑줄·메모 추가]로 오면 주소에 ?book=책id가 붙어 그 책이 골라져 있다
export default function NewNotePage({ searchParams }: PageProps<"/notes/new">) {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <Suspense fallback={<NoteFormSkeleton />}>
        <NoteFormLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function NoteFormLoader({ searchParams }: { searchParams: PageProps<"/notes/new">["searchParams"] }) {
  const [{ book }, books] = await Promise.all([searchParams, getNoteBooks()]);
  const initialBookId = typeof book === "string" ? book : null;
  return <NoteForm books={books} initialBookId={initialBookId} />;
}

// 불러오는 동안: 상단바·책 줄·입력창 모양의 회색 자리표시
function NoteFormSkeleton() {
  return (
    <LoadingState className="flex flex-col gap-6">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-27 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-19 w-24" />
      <Skeleton className="h-32 w-full" />
    </LoadingState>
  );
}
