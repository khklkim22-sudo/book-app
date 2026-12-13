// 기록 입력값 검사. 기록 추가 화면(브라우저)과 Server Action(서버)에서 함께 쓴다
// 규칙(PRD F3, notes 테이블): 밑줄 문장·내 생각 중 하나는 꼭 있어야 함(공백만은 비어 있는 것으로 봄),
// 페이지는 비워도 되고 있으면 1 이상의 정수

export type NoteErrors = { content?: string; page?: string };

export type NoteCheck =
  | { ok: true; quote: string | null; thought: string | null; page: number | null }
  | { ok: false; errors: NoteErrors };

export function checkNote(quoteText: string, thoughtText: string, pageText: string): NoteCheck {
  const errors: NoteErrors = {};
  // 앞뒤 공백은 지우고, 비었으면 '없음'(null)으로 저장한다
  const quote = quoteText.trim() || null;
  const thought = thoughtText.trim() || null;
  const pageValue = pageText.trim();
  let page: number | null = null;

  if (!quote && !thought) errors.content = "밑줄 문장이나 내 생각 중 하나는 적어 주세요.";

  if (pageValue !== "") {
    if (!/^\d+$/.test(pageValue) || Number(pageValue) < 1) errors.page = "페이지는 1 이상의 숫자로 입력해 주세요.";
    else if (Number(pageValue) > 100000) errors.page = "페이지가 너무 커요. 다시 확인해 주세요.";
    else page = Number(pageValue);
  }

  if (errors.content || errors.page) return { ok: false, errors };
  return { ok: true, quote, thought, page };
}
