// 브라우저에서 서버 파일(/export)을 받아 내려받기. 기록 내보내기(F12)·백업(F21) 카드가 함께 쓴다.
// 실패하면 오류를 던진다(카드가 DOWNLOAD_FAIL_MESSAGE 토스트로 알림)

export const DOWNLOAD_FAIL_MESSAGE = "파일을 만들지 못했어요. 다시 시도해 주세요.";

// 서버가 보내 준 이름(Content-Disposition의 filename*). 없으면 기본 이름
function fileNameFrom(res: Response, fallback: string): string {
  const match = /filename\*=UTF-8''([^;]+)/.exec(res.headers.get("Content-Disposition") ?? "");
  return match ? decodeURIComponent(match[1]) : fallback;
}

export async function downloadFile(url: string, fallbackName: string): Promise<void> {
  const res = await fetch(url, { cache: "no-store" });
  // 로그인이 풀려 /login으로 넘어간 경우도 실패로 본다
  if (!res.ok || res.redirected) throw new Error(`내려받기 응답 ${res.status}`);
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = fileNameFrom(res, fallbackName);
  document.body.appendChild(a);
  a.click();
  a.remove();
  // 휴대폰이 파일을 다 받을 시간을 준 뒤 정리
  setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
}
