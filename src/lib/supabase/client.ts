// 화면(브라우저)에서 Supabase를 쓸 때 부르는 함수.
// 공개 값(URL, 공개 키)만 쓴다. 데이터는 RLS가 지킨다.
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
