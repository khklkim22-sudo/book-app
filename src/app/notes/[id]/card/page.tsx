import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NotebookPenIcon, QuoteIcon } from "lucide-react";

import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";
import { initialCardText } from "@/lib/sentence-card";
import { toQueryString } from "@/lib/query-string";

import { getEditableNote } from "../edit/my-note";
import { SentenceCardEditor } from "./sentence-card-editor";

export const metadata: Metadata = { title: "문장 카드 · 독서 기록" };

// 문장 카드(/notes/[id]/card, PRD F16): 밑줄 문장을 카드 이미지로 미리 보고, 카드용 문장만 고친다. 하단 탭 없음
// 기록 수정 화면에서 받은 주소 뒤 조건(?from=notes 등)을 그대로 들고 다녀서, 기록 수정으로 돌아가도 돌아갈 곳이 그대로
export default function SentenceCardPage({ params, searchParams }: PageProps<"/notes/[id]/card">) {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <Suspense fallback={<SentenceCardSkeleton />}>
        <SentenceCardLoader params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SentenceCardLoader({
  params,
  searchParams,
}: {
  params: PageProps<"/notes/[id]/card">["params"];
  searchParams: PageProps<"/notes/[id]/card">["searchParams"];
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

  const editHref = `/notes/${note.id}/edit${toQueryString(query)}`;
  const quote = note.quote?.trim();
  if (!quote) {
    return (
      <EmptyState
        icon={QuoteIcon}
        title="밑줄 문장이 있는 기록만 카드로 만들 수 있어요"
        description="기록 수정에서 밑줄 문장을 적은 뒤 다시 만들어 보세요."
        action={
          <Link href={editHref} className={buttonVariants({ variant: "secondary" })}>
            기록 수정으로
          </Link>
        }
      />
    );
  }

  return (
    <SentenceCardEditor
      noteId={note.id}
      initialText={initialCardText(quote)}
      editHref={editHref}
    />
  );
}

// 화면 여는 중: 상단바, 정사각형 미리보기, 입력창 모양의 회색 자리표시
function SentenceCardSkeleton() {
  return (
    <LoadingState className="flex flex-col gap-6">
      <Skeleton className="h-12 w-full" />
      <div className="flex flex-col gap-4">
        <Skeleton className="aspect-square w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    </LoadingState>
  );
}
