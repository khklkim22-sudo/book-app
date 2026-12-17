import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { NotebookPenIcon, SearchXIcon } from "lucide-react";

import { Card } from "@/components/card";
import { chipToggleClass } from "@/components/chip-toggle-class";
import { NoteCard } from "@/components/note-card";
import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";
import { EmotionIcon } from "@/components/emotion-icon";
import { EMOTIONS, type Emotion } from "@/lib/emotions";

import { getMyBooks } from "./my-books";
import { filterNotes, filterNotesByChip, getMyNotes } from "./my-notes";
import { SearchInput } from "./search/search-box";
import { SimilarNotes, SimilarNotesSkeleton } from "./similar-notes";
import { fromNotesParams, notesHref } from "./view";

// 제목 옆 "기록 N개" (서재 '기록' 쪽)
export async function NoteCount() {
  const notes = await getMyNotes();
  return <p className="text-body text-text-sub">기록 {notes.length}개</p>;
}

// 서재 '기록' 쪽: 기록 검색창 + 모든 책의 기록 카드를 날짜순으로 (PRD F4 날짜순 목록·키워드 검색, UI.md 6장)
// 검색어(query)가 있으면 밑줄 문장·내 생각에 그 글자가 들어간 기록만 보인다.
// 감정 칩(chip, PRD F6)을 고르면 그 칩이 붙은 기록만. 검색어와 함께 쓰면 둘 다 맞는 기록만.
// 검색어가 있으면 그 아래에 "뜻이 비슷한 기록"(PRD F10, similar-notes.tsx)이 이어진다.
// 카드 위 책 제목을 누르면 책 상세로. 거기서 "‹ 서재"를 누르면 다시 '기록' 쪽으로 돌아온다(?from=notes, 검색어·칩도 그대로)
export async function AllNotes({ query, chip }: { query: string; chip: Emotion | null }) {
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

  const searched = query ? filterNotes(notes, query) : notes;
  const shown = chip ? filterNotesByChip(searched, chip) : searched;
  const chipLabel = chip ? EMOTIONS.find((e) => e.key === chip)?.label : null;
  const from = fromNotesParams({ query, chip });

  // 결과 개수 줄: "'공감' 기록 3개" / "'용기' 검색 결과 2개" / "'공감' · '용기' 검색 결과 1개"
  let summary: React.ReactNode = null;
  if (query) {
    summary = (
      <>
        {chipLabel && <>&lsquo;{chipLabel}&rsquo; · </>}&lsquo;{query}&rsquo; 검색 결과 {shown.length}개
      </>
    );
  } else if (chipLabel) {
    summary = (
      <>
        &lsquo;{chipLabel}&rsquo; 기록 {shown.length}개
      </>
    );
  }

  return (
    <>
      <NoteSearchBox query={query} chip={chip} />
      <NoteChipFilter query={query} chip={chip} />

      {summary && (
        <div className="-my-3 flex min-h-11 items-center justify-between gap-2">
          <p className="min-w-0 truncate text-sub text-text-sub" aria-live="polite">
            {summary}
          </p>
          {query && (
            <Link
              href={notesHref({ chip })}
              className="-mr-2 flex h-11 shrink-0 items-center rounded-lg px-2 text-sub text-text-sub active:bg-track"
            >
              검색 지우기
            </Link>
          )}
        </div>
      )}

      {shown.length === 0 ? (
        query ? (
          // 검색어가 있으면 아래 "뜻이 비슷한 기록"이 이어지므로 짧게 한 줄만 (UI.md 기록 검색창, PRD F10)
          <p className="-mt-2 text-body text-text-sub">
            {chip ? "이 칩과 단어에 맞는 기록은 없어요" : "이 단어가 들어간 기록은 없어요"}
          </p>
        ) : chip ? (
          <EmptyState
            icon={SearchXIcon}
            title="결과 없음"
            description={
              query ? "이 칩과 단어에 맞는 기록이 없어요." : "이 칩이 붙은 기록이 없어요."
            }
            action={
              <Link href={notesHref({ query })} className={buttonVariants({ variant: "secondary" })}>
                칩 해제
              </Link>
            }
          />
        ) : null
      ) : (
        <ul aria-label={query || chip ? "검색 결과" : "모든 기록"} className="flex flex-col gap-4">
          {shown.map((note) => (
            <li key={note.id}>
              <NoteCard
                note={note}
                book={{ title: note.book.title, href: `/books/${note.book.id}?${from}` }}
                href={`/notes/${note.id}/edit?${from}`}
              />
            </li>
          ))}
        </ul>
      )}

      {/* 뜻이 비슷한 기록(PRD F10): 검색어가 있을 때만. 글자 일치 결과는 먼저 보이고, 찾는 동안 회색 자리표시 */}
      {query && (
        <Suspense key={`${query}|${chip ?? ""}`} fallback={<SimilarNotesSkeleton />}>
          <SimilarNotes query={query} chip={chip} excludeIds={shown.map((n) => n.id)} />
        </Suspense>
      )}
    </>
  );
}

// 기록 검색창: 검색어를 입력하고 Enter → /library?view=notes&q=검색어 (책 검색과 같은 모양, UI.md 5장)
// 고른 감정 칩이 있으면 함께 보내서 검색해도 칩이 풀리지 않게 한다
function NoteSearchBox({ query, chip }: { query: string; chip: Emotion | null }) {
  return (
    <Form action="/library" role="search" className="-mt-2">
      <input type="hidden" name="view" value="notes" />
      {chip && <input type="hidden" name="chip" value={chip} />}
      <SearchInput key={query} defaultValue={query} aria-label="기록 검색" placeholder="밑줄, 내 생각에서 찾기" />
    </Form>
  );
}

// 감정 칩 걸러보기 (PRD F6, UI.md 칩): 칩 4개. 누르면 그 칩만, 고른 칩을 다시 누르면 해제(한 번에 하나).
// 주소에 남겨서(&chip=) 새로고침·뒤로가기에도 유지. 검색어는 그대로 둔다
function NoteChipFilter({ query, chip }: { query: string; chip: Emotion | null }) {
  return (
    <nav aria-label="감정 칩으로 걸러보기" className="-mt-2 flex flex-wrap gap-2">
      {EMOTIONS.map((e) => {
        const active = e.key === chip;
        return (
          <Link
            key={e.key}
            href={notesHref({ query, chip: active ? null : e.key })}
            aria-current={active ? true : undefined}
            className={chipToggleClass(active)}
            scroll={false}
          >
            <EmotionIcon emotion={e.key} className="size-4" />
            {e.label}
          </Link>
        );
      })}
    </nav>
  );
}

// 불러오는 동안: 검색창 + 기록 카드 3개 모양의 회색 자리표시
export function AllNotesSkeleton() {
  return (
    <LoadingState className="-mt-2 flex flex-col gap-4">
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-3/4" />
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
