// 읽은 페이지·전체 쪽수 입력값 검사. 바텀 시트(브라우저)와 Server Action(서버)에서 함께 쓴다
// 규칙(PRD F2): 전체 쪽수는 1 이상, 읽은 페이지는 0 이상 전체 쪽수 이하. 둘 다 정수

export type PagesErrors = { currentPage?: string; totalPages?: string };

export type PagesCheck =
  | { ok: true; currentPage: number; totalPages: number }
  | { ok: false; errors: PagesErrors };

// 입력창 글자("152")를 정수로. 비었거나 정수가 아니면 null
function toInt(value: string): number | null {
  const v = value.trim();
  if (!/^-?\d+$/.test(v)) return null;
  return Number(v);
}

export function checkPages(currentText: string, totalText: string): PagesCheck {
  const errors: PagesErrors = {};
  const total = toInt(totalText);
  const current = toInt(currentText);

  if (totalText.trim() === "") errors.totalPages = "전체 쪽수를 입력해 주세요.";
  else if (total === null || total < 1) errors.totalPages = "전체 쪽수는 1 이상의 숫자로 입력해 주세요.";
  else if (total > 100000) errors.totalPages = "전체 쪽수가 너무 커요. 다시 확인해 주세요.";

  if (currentText.trim() === "") errors.currentPage = "읽은 페이지를 입력해 주세요.";
  else if (current === null || current < 0) errors.currentPage = "읽은 페이지는 0 이상의 숫자로 입력해 주세요.";
  else if (total !== null && !errors.totalPages && current > total)
    errors.currentPage = `읽은 페이지는 전체 쪽수(${total}쪽)보다 클 수 없어요.`;

  if (errors.currentPage || errors.totalPages || current === null || total === null) {
    return { ok: false, errors };
  }
  return { ok: true, currentPage: current, totalPages: total };
}
