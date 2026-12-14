// 날짜 글자 만들기. 서버·화면(브라우저) 양쪽에서 쓴다

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

/** "2026-12-13" → "12월 13일 일요일" */
export function formatHomeDate(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 ${WEEKDAYS[date.getUTCDay()]}`;
}
