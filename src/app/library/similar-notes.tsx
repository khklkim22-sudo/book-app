import { fillMissingEmbeddings } from "@/lib/note-embeddings";
import { createClient } from "@/lib/supabase/server";

// 서재 '기록' 쪽 "뜻이 비슷한 기록" (PRD F10). 검색어가 있을 때만 그린다.
// 지금(체크리스트 2번)은 벡터가 빈 내 기록을 먼저 채우기만 한다. 결과 표시는 3번에서 붙인다
export async function SimilarNotes() {
  const supabase = await createClient();
  try {
    await fillMissingEmbeddings(supabase);
  } catch (e) {
    // 3번에서 "불러오지 못했어요" + [다시 시도]로 바꾼다. 지금은 글자 검색 결과를 가리지 않게 기록만 남긴다
    console.error("빈 벡터 채우기 실패", e instanceof Error ? e.message : e);
  }
  return null;
}
