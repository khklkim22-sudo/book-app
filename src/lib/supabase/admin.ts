// 관리자 권한 Supabase(비밀 키). RLS를 건너뛰므로 서버 코드(Server Action, Route Handler)에서만 쓴다.
// 지금은 계정 삭제에만 쓴다. NEXT_PUBLIC_이 없는 값이라 브라우저로는 전달되지 않는다.
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) throw new Error("SUPABASE_SECRET_KEY가 설정되지 않았어요");

  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
