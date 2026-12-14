// 목표 입력값 검사. 바텀 시트(브라우저)와 Server Action(서버)에서 함께 쓴다
// 규칙(PRD F7·5장): 월 기록일 목표 1~31일, 연간 완독 목표 1~365권, 정수. 비우면 목표 없음(null)

export type GoalErrors = { monthly?: string; yearly?: string };

export type GoalCheck =
  | { ok: true; monthly: number | null; yearly: number | null }
  | { ok: false; errors: GoalErrors };

// 입력창 글자 하나를 검사한다. 비었으면 null(목표 없음), 잘못됐으면 오류 문구
function checkOne(text: string, max: number, unit: string, name: string): { value: number | null } | { error: string } {
  const v = text.trim();
  if (v === "") return { value: null };
  if (!/^\d+$/.test(v)) return { error: `${name}는 숫자로 입력해 주세요.` };
  const n = Number(v);
  if (n < 1 || n > max) return { error: `${name}는 1~${max}${unit} 사이로 입력해 주세요.` };
  return { value: n };
}

export function checkGoals(monthlyText: string, yearlyText: string): GoalCheck {
  const monthly = checkOne(monthlyText, 31, "일", "월 기록일 목표");
  const yearly = checkOne(yearlyText, 365, "권", "연간 완독 목표");

  if ("error" in monthly || "error" in yearly) {
    return {
      ok: false,
      errors: {
        monthly: "error" in monthly ? monthly.error : undefined,
        yearly: "error" in yearly ? yearly.error : undefined,
      },
    };
  }
  return { ok: true, monthly: monthly.value, yearly: yearly.value };
}
