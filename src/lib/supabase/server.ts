// 서버(Server Component, Server Action, Route Handler)에서 Supabase를 쓸 때 부르는 함수.
// 요청마다 새로 만든다. 로그인 정보는 쿠키로 읽고 쓴다.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component에서는 쿠키를 쓸 수 없어 오류가 난다.
            // 로그인 상태 새로 고침은 F1 단계에서 추가할 proxy.ts가 맡으므로 무시한다.
          }
        },
      },
    },
  );
}
