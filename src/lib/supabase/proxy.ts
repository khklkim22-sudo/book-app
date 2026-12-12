// proxy.ts에서 부르는 함수: 요청마다 Supabase 로그인 상태(쿠키)를 새로 고친다.
// 이게 있어야 새로고침하거나 시간이 지나도 로그인이 유지된다.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
          // 로그인 정보가 담긴 응답이 캐시되지 않게 하는 헤더
          Object.entries(headers ?? {}).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        },
      },
    },
  );

  // createServerClient와 getClaims() 사이에 다른 코드를 넣지 말 것(공식 문서).
  // getClaims()가 만료된 로그인 토큰을 새로 고친다. getSession()은 믿지 말 것.
  await supabase.auth.getClaims();

  // 로그인 안 한 사용자를 /login으로 보내는 기능은 PRD 'F1 로그인' 넷째 항목에서 추가한다.
  return supabaseResponse;
}
