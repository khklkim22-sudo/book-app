import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NotebookPenIcon } from "lucide-react";

import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";
import { toQueryString } from "@/lib/query-string";

import { readNotesReturnHref } from "@/app/library/view";
import { NoteForm } from "@/app/notes/new/note-form";

import { getEditableNote } from "./my-note";

export const metadata: Metadata = { title: "기록 수정 · 독서 기록" };

// 기록 수정(/notes/[id]/edit): 기록 추가 화면을 다시 쓴다. 하단 탭 없음 (PRD F4·Q12, UI.md 6장)
// 서재 '기록' 쪽에서 오면 ?from=notes 가 붙어, 저장·삭제 후 서재 '기록' 쪽(고른 검색어·칩 그대로)으로 돌아간다. 아니면 책 상세로
export default function EditNotePage({ params, searchParams }: PageProps<"/notes/[id]/edit">) {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <Suspense fallback={<EditNoteSkeleton />}>
        <EditNoteLoader params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function EditNoteLoader({
  params,
  searchParams,
}: {
  params: PageProps<"/notes/[id]/edit">["params"];
  searchParams: PageProps<"/notes/[id]/edit">["searchParams"];
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const note = await getEditableNote(id);

  if (!note) {
    return (
      <EmptyState
        icon={NotebookPenIcon}
        title="기록을 찾을 수 없어요"
        description="이미 지운 기록이거나 잘못된 주소예요."
        action={
          <Link href="/library" className={buttonVariants({ variant: "primary" })}>
            서재로
          </Link>
        }
      />
    );
  }

  const returnHref = readNotesReturnHref(query) ?? `/books/${note.book.id}`;
  return (
    <NoteForm
      books={[note.book]}
      initialBookId={note.book.id}
      edit={{
        noteId: note.id,
        quote: note.quote,
        thought: note.thought,
        page: note.page,
        emotions: note.emotions,
        returnHref,
        // 기록 수정 주소 뒤 조건(?from=notes 등)을 문장 카드 화면에도 들고 가서, 돌아왔을 때 돌아갈 곳이 그대로
        cardHref: `/notes/${note.id}/card${toQueryString(query)}`,
      }}
    />
  );
}

// 불러오는 동안: 상단바·책 줄·입력창 모양의 회색 자리표시
function EditNoteSkeleton() {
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
