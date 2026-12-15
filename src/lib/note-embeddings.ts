// 의미 검색용 벡터 만들기 (PRD F10). 비밀 키(OPENAI_API_KEY)를 쓰므로 서버에서만 부른다.
// 브라우저 코드에서 이 파일을 불러오면 빌드가 실패하도록 막는다.
import "server-only";

import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** 벡터를 만드는 OpenAI 모델 (TECH_STACK.md). 숫자 1536개를 돌려준다(notes.embedding과 같은 크기) */
const EMBEDDING_MODEL = "text-embedding-3-small";

/** 검색할 때 한 번에 채우는 빈 벡터 기록 수. 남은 것은 다음 검색 때 채운다 */
const FILL_BATCH = 100;

/** OpenAI가 이 시간 안에 답하지 않으면 실패로 본다 */
const TIMEOUT_MS = 15_000;

// 벡터로 바꿀 글: 밑줄 문장 + 내 생각 (책 제목·날짜는 보내지 않음, PRD F10 규칙)
export function noteEmbeddingText(quote: string | null, thought: string | null): string {
  return [quote, thought].filter((t): t is string => !!t).join("\n");
}

// 글 여러 개를 한 번에 벡터로 바꾼다. 실패하면 오류를 던진다
// https://platform.openai.com/docs/api-reference/embeddings/create
export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY가 없어요");

  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: EMBEDDING_MODEL, input: texts }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`OpenAI 벡터 만들기 실패 ${res.status} ${detail.slice(0, 200)}`);
  }

  const json = (await res.json()) as { data: { index: number; embedding: number[] }[] };
  // 보낸 순서대로 맞춘다
  const vectors: number[][] = new Array(texts.length);
  for (const d of json.data) vectors[d.index] = d.embedding;
  if (vectors.some((v) => !Array.isArray(v))) throw new Error("OpenAI 응답에 빠진 벡터가 있어요");
  return vectors;
}

type NoteForEmbedding = {
  id: string;
  quote: string | null;
  thought: string | null;
  updated_at: string;
};

// 기록들의 벡터를 만들어 저장한다(RLS로 내 기록만 바뀜).
// 벡터를 만드는 사이에 기록이 고쳐졌으면(updated_at이 달라짐) 저장하지 않는다: 옛 내용의 벡터가 남지 않게.
// 그 기록은 DB 트리거가 벡터를 비워 두므로 다음 검색 때 다시 채워진다. 저장한 개수를 돌려준다
async function saveEmbeddings(supabase: Supabase, notes: NoteForEmbedding[]): Promise<number> {
  if (notes.length === 0) return 0;
  const vectors = await embedTexts(notes.map((n) => noteEmbeddingText(n.quote, n.thought)));

  const results = await Promise.all(
    notes.map((n, i) =>
      supabase
        .from("notes")
        .update({ embedding: JSON.stringify(vectors[i]) })
        .eq("id", n.id)
        .eq("updated_at", n.updated_at)
        .select("id")
    )
  );

  let saved = 0;
  for (const { data, error } of results) {
    if (error) console.error("벡터 저장 실패", error.message, error.code, error.details);
    else saved += data.length;
  }
  return saved;
}

// 기록 하나를 저장·수정한 뒤 벡터를 만든다 (PRD F10).
// 실패해도 기록 저장은 이미 성공했으므로 기록만 남긴다. 벡터가 빈 기록은 검색할 때 다시 채운다
export async function embedNoteAfterSave(supabase: Supabase, note: NoteForEmbedding): Promise<void> {
  try {
    await saveEmbeddings(supabase, [note]);
  } catch (e) {
    console.error("기록 저장 뒤 벡터 만들기 실패", e instanceof Error ? e.message : e);
  }
}

// 검색할 때: 벡터가 빈 내 기록(기존 기록, 만들기에 실패한 기록, 고친 기록)을 먼저 채운다 (PRD F10).
// 실패하면 오류를 던진다(화면에서 "불러오지 못했어요" + 다시 시도). 채운 개수를 돌려준다
export async function fillMissingEmbeddings(supabase: Supabase): Promise<number> {
  const { data, error } = await supabase
    .from("notes")
    .select("id, quote, thought, updated_at")
    .is("embedding", null)
    .order("created_at", { ascending: false })
    .limit(FILL_BATCH);

  if (error) {
    console.error("빈 벡터 기록 불러오기 실패", error.message, error.code, error.details);
    throw new Error("빈 벡터 기록을 불러오지 못했어요");
  }
  return saveEmbeddings(supabase, data);
}
