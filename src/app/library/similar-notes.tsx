import { Card } from "@/components/card";
import { NoteCard } from "@/components/note-card";
import { LoadingState, Skeleton } from "@/components/screen-states";
import type { Emotion } from "@/lib/emotions";
import { embedTexts, fillMissingEmbeddings } from "@/lib/note-embeddings";
import { createClient } from "@/lib/supabase/server";

import { getMyNotes, type MyNote } from "./my-notes";
import { SimilarNotesError } from "./similar-notes-error";
import { fromNotesParams } from "./view";

/** 뜻이 비슷한 기록 최대 개수 (PRD F10) */
const SIMILAR_COUNT = 10;

/** 이 값보다 덜 비슷한(0~1) 기록은 넣지 않는다 (PRD F10 "너무 동떨어진 기록"). OpenAI 결제 뒤 실제 결과를 보고 조정 */
const SIMILARITY_MIN = 0.3;

// 서재 '기록' 쪽 "뜻이 비슷한 기록" (PRD F10, UI.md 기록 검색창). 검색어가 있을 때만 그린다.
// 1) 벡터가 빈 내 기록을 먼저 채우고 2) 검색어를 벡터로 바꿔 3) DB 함수(match_notes)로 가까운 내 기록을 찾는다.
// 위 글자 일치 결과에 이미 나온 기록(excludeIds)은 빼고, 감정 칩을 골랐으면 그 칩이 붙은 기록만
export async function SimilarNotes({
  query,
  chip,
  excludeIds,
}: {
  query: string;
  chip: Emotion | null;
  excludeIds: string[];
}) {
  let similar: MyNote[];
  try {
    similar = await findSimilarNotes(query, chip, excludeIds);
  } catch (e) {
    console.error("뜻이 비슷한 기록 찾기 실패", e instanceof Error ? e.message : e);
    return (
      <SimilarSection>
        <SimilarNotesError />
      </SimilarSection>
    );
  }

  const from = fromNotesParams({ query, chip });
  return (
    <SimilarSection>
      {similar.length === 0 ? (
        <p className="text-body text-text-sub">뜻이 비슷한 기록을 찾지 못했어요</p>
      ) : (
        <ul aria-label="뜻이 비슷한 기록" className="flex flex-col gap-4">
          {similar.map((note) => (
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
    </SimilarSection>
  );
}

async function findSimilarNotes(query: string, chip: Emotion | null, excludeIds: string[]): Promise<MyNote[]> {
  const supabase = await createClient();
  const [, [queryVector]] = await Promise.all([fillMissingEmbeddings(supabase), embedTexts([query])]);

  const { data, error } = await supabase.rpc("match_notes", {
    p_query: JSON.stringify(queryVector),
    p_count: SIMILAR_COUNT,
    p_min_similarity: SIMILARITY_MIN,
    p_exclude_ids: excludeIds,
    p_emotion: chip,
  });
  if (error) {
    console.error("match_notes 실패", error.message, error.code, error.details);
    throw new Error("비슷한 기록을 찾지 못했어요");
  }

  // 돌려받은 순서(가까운 순서) 그대로, 카드에 쓸 내용은 이미 불러온 내 기록 목록에서 찾는다
  const notes = await getMyNotes();
  const byId = new Map(notes.map((n) => [n.id, n]));
  return (data as { id: string }[]).map((row) => byId.get(row.id)).filter((n): n is MyNote => !!n);
}

// 묶음 틀: 제목 "뜻이 비슷한 기록" + 내용. 글자 일치 결과와 24px 떨어진다
function SimilarSection({ children }: { children: React.ReactNode }) {
  return (
    <section aria-labelledby="similar-notes-title" className="flex flex-col gap-3">
      <h2 id="similar-notes-title" className="text-sub text-text-sub">
        뜻이 비슷한 기록
      </h2>
      {children}
    </section>
  );
}

// 찾는 중: 제목 + 회색 자리표시 카드 2개
export function SimilarNotesSkeleton() {
  return (
    <SimilarSection>
      <LoadingState className="flex flex-col gap-4">
        {[0, 1].map((i) => (
          <Card key={i} className="flex flex-col gap-3">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-4 w-1/3" />
          </Card>
        ))}
      </LoadingState>
    </SimilarSection>
  );
}
