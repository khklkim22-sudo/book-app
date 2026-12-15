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
  const { data } = await supabase.auth.getClaims();
  const loggedIn = Boolean(data?.claims?.sub);
  const { pathname } = request.nextUrl;

  // PRD F1 규칙: 로그인 안 했으면 /login으로, 로그인했는데 /login에 오면 첫 화면으로
  if (!loggedIn && !isPublicPath(pathname)) {
    return redirectWithCookies(request, "/login", supabaseResponse);
  }
  if (loggedIn && pathname === "/login") {
    return redirectWithCookies(request, "/", supabaseResponse);
  }

  return supabaseResponse;
}

// 로그인 없이 열 수 있는 주소: 로그인 화면, 카카오·구글에서 돌아오는 주소,
// 개인정보 처리방침(PRD F12, 앱 심사에서 주소를 확인함)
function isPublicPath(pathname: string) {
  return pathname === "/login" || pathname.startsWith("/auth/") || pathname === "/privacy";
}

// 다른 주소로 보낼 때도 새로 고친 로그인 쿠키·캐시 금지 헤더를 함께 넘긴다(공식 문서)
function redirectWithCookies(request: NextRequest, path: string, from: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = path;
  url.search = "";
  const response = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  ["cache-control", "expires", "pragma"].forEach((key) => {
    const value = from.headers.get(key);
    if (value) response.headers.set(key, value);
  });
  return response;
}
