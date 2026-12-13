import Form from "next/form";
import Link from "next/link";
import { NotebookPenIcon, SearchXIcon } from "lucide-react";

import { Card } from "@/components/card";
import { NoteCard } from "@/components/note-card";
import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";

import { getMyBooks } from "./my-books";
import { filterNotes, getMyNotes } from "./my-notes";
import { SearchInput } from "./search/search-box";

// 제목 옆 "기록 N개" (서재 '기록' 쪽)
export async function NoteCount() {
  const notes = await getMyNotes();
  return <p className="text-body text-text-sub">기록 {notes.length}개</p>;
}

// 서재 '기록' 쪽: 기록 검색창 + 모든 책의 기록 카드를 날짜순으로 (PRD F4 날짜순 목록·키워드 검색, UI.md 6장)
// 검색어(query)가 있으면 밑줄 문장·내 생각에 그 글자가 들어간 기록만 보인다.
// 카드 위 책 제목을 누르면 책 상세로. 거기서 "‹ 서재"를 누르면 다시 '기록' 쪽으로 돌아온다(?from=notes)
export async function AllNotes({ query }: { query: string }) {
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

  const shown = query ? filterNotes(notes, query) : notes;

  return (
    <>
      <NoteSearchBox query={query} />

      {query && (
        <div className="-my-3 flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-sub text-text-sub" aria-live="polite">
            &lsquo;{query}&rsquo; 검색 결과 {shown.length}개
          </p>
          <Link
            href="/library?view=notes"
            className="-mr-2 flex h-11 shrink-0 items-center rounded-lg px-2 text-sub text-text-sub active:bg-track"
          >
            검색 지우기
          </Link>
        </div>
      )}

      {shown.length === 0 ? (
        <EmptyState
          icon={SearchXIcon}
          title="결과 없음"
          description="이 단어가 들어간 기록이 없어요. 다른 단어로 찾아보세요."
        />
      ) : (
        <ul aria-label={query ? "검색 결과" : "모든 기록"} className="flex flex-col gap-4">
          {shown.map((note) => (
            <li key={note.id}>
              <NoteCard
                note={note}
                book={{ title: note.book.title, href: `/books/${note.book.id}?from=notes` }}
                href={`/notes/${note.id}/edit?from=notes`}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// 기록 검색창: 검색어를 입력하고 Enter → /library?view=notes&q=검색어 (책 검색과 같은 모양, UI.md 5장)
function NoteSearchBox({ query }: { query: string }) {
  return (
    <Form action="/library" role="search" className="-mt-2">
      <input type="hidden" name="view" value="notes" />
      <SearchInput key={query} defaultValue={query} aria-label="기록 검색" placeholder="밑줄, 내 생각에서 찾기" />
    </Form>
  );
}

// 불러오는 동안: 검색창 + 기록 카드 3개 모양의 회색 자리표시
export function AllNotesSkeleton() {
  return (
    <LoadingState className="-mt-2 flex flex-col gap-4">
      <Skeleton className="h-11 w-full" />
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
