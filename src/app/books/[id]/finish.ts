// 완독 처리 입력값 검사. 바텀 시트(브라우저)와 Server Action(서버)에서 함께 쓴다
// 규칙(PRD Q7): 별점은 1~5 정수(필수), 한줄평은 최대 100자(선택)

export const REVIEW_MAX = 100;

export type FinishErrors = { rating?: string; review?: string };

export type FinishCheck =
  | { ok: true; rating: number; review: string | null }
  | { ok: false; errors: FinishErrors };

export function checkFinish(rating: number | null, reviewText: string): FinishCheck {
  const errors: FinishErrors = {};
  const review = reviewText.trim();

  if (rating === null) errors.rating = "별점을 골라 주세요.";
  else if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "별점은 1~5개 중에서 골라 주세요.";

  if (review.length > REVIEW_MAX) errors.review = `한줄평은 ${REVIEW_MAX}자까지 쓸 수 있어요.`;

  if (errors.rating || errors.review || rating === null) return { ok: false, errors };
  // 비워 두면 null로 저장
  return { ok: true, rating, review: review === "" ? null : review };
}
