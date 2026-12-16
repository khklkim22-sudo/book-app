// 달("YYYY-MM") 계산. 서버·화면(브라우저) 양쪽에서 쓴다. 시간대 영향을 받지 않도록 UTC로만 계산한다

/** "2026-12"에서 n달 앞뒤로 옮긴 달 */
export function shiftMonth(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const date = new Date(Date.UTC(y!, m! - 1 + n, 1));
  return date.toISOString().slice(0, 7);
}

/** "2026-12" 모양인지 */
export function isMonth(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}
