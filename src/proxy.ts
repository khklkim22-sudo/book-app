// Next.js 16의 proxy(예전 이름 middleware): 페이지를 열기 전에 서버에서 먼저 실행된다.
import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // 이미지·아이콘·매니페스트 같은 정적 파일에는 실행하지 않는다
  // (매니페스트는 로그인 전에도 휴대폰이 읽어야 해서 로그인 검사에서 뺀다)
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
