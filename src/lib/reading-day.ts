// 이 앱의 '하루'는 한국 시간(Asia/Seoul) 새벽 4시에 바뀐다 (CLAUDE.md)
// 예: 12월 14일 새벽 2시 → "2026-12-13"
export function readingDay(now: Date = new Date()): string {
  // 한국 시간은 UTC+9(서머타임 없음). 4시간을 빼면 새벽 4시 전은 전날이 된다
  const shifted = new Date(now.getTime() + (9 - 4) * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 10);
}
