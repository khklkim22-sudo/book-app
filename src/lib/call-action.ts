// 화면(브라우저)에서 서버 동작(Server Action)을 부를 때 쓴다.
// 서버가 "실패"라고 답하면 그 결과({ error })가 그대로 온다. 그런데 인터넷이 끊겨 서버에 아예 닿지 못하면
// 결과 대신 오류가 던져져서, 버튼이 '저장 중'으로 멈추고 아무 알림도 뜨지 않는다.
// 이 함수는 그런 경우에도 { error: "인터넷 연결을 …" }를 돌려줘서, 화면이 평소 실패와 똑같이 처리하게 한다.

export const NETWORK_ERROR = "인터넷 연결을 확인하고 다시 시도해 주세요.";

export async function callAction<T>(action: Promise<T>): Promise<T | { error: string; fieldErrors?: undefined }> {
  try {
    return await action;
  } catch (e) {
    // Next.js가 화면 이동(redirect 등)에 쓰는 신호는 오류가 아니므로 그대로 넘긴다
    if (e && typeof e === "object" && "digest" in e && String(e.digest).startsWith("NEXT_")) throw e;
    console.error("서버에 닿지 못했어요", e);
    return { error: NETWORK_ERROR, fieldErrors: undefined };
  }
}
