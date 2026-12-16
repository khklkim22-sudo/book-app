// 문장 카드 이미지(PRD F16): GET /notes/[id]/card/image?text=카드에 넣을 문장
// 서버에서 1080×1080 PNG를 만들어 바로 보낸다. 어디에도 저장하지 않는다
// 내 기록만(RLS): 남의 기록·없는 기록·밑줄 문장 없는 기록은 404. text가 없으면 밑줄 문장 그대로
import { cardBookLine, initialCardText, normalizeCardText } from "@/lib/sentence-card";
import { renderSentenceCard } from "@/lib/sentence-card-image";
import { createClient } from "@/lib/supabase/server";

import { getEditableNote } from "../../edit/my-note";

export async function GET(request: Request, { params }: RouteContext<"/notes/[id]/card/image">) {
  const { id } = await params;

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return new Response("로그인이 필요해요", { status: 401 });

  let note;
  try {
    note = await getEditableNote(id);
  } catch {
    return new Response("기록을 불러오지 못했어요", { status: 500 });
  }
  const quote = note?.quote?.trim();
  if (!note || !quote) return new Response("기록을 찾을 수 없어요", { status: 404 });

  const raw = new URL(request.url).searchParams.get("text");
  const text = raw === null ? initialCardText(quote) : normalizeCardText(raw);
  if (text === "") return new Response("카드에 넣을 문장을 써 주세요", { status: 400 });

  return renderSentenceCard(text, cardBookLine(note.book.title, note.book.authors));
}
