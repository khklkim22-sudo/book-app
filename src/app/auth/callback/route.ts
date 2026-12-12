// 카카오(나중에 구글)에서 로그인을 마치고 돌아오는 주소.
// 받은 코드를 Supabase 로그인으로 바꾸고 앱 화면으로 보낸다.
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  let next = searchParams.get("next") ?? "/";
  // 다른 사이트로 보내는 주소는 막는다
  if (!next.startsWith("/") || next.startsWith("//")) next = "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const forwardedHost = request.headers.get("x-forwarded-host");
      if (process.env.NODE_ENV !== "development" && forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // 로그인을 취소했거나 실패하면 로그인 화면에서 안내한다
  return NextResponse.redirect(`${origin}/login?error=login_failed`);
}
