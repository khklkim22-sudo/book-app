// 임시 첫 화면에서 로그인 상태를 보여 주는 부분(로그인 확인용). 홈 화면(F5)을 만들 때 지운다.
import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

export async function LoginStatus() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (!userId) {
    return (
      <Link href="/login" className="text-body text-primary underline underline-offset-4">
        로그인하러 가기
      </Link>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("user_id", userId)
    .maybeSingle();

  return <p className="text-body">{profile?.nickname ?? "이름 없음"}님으로 로그인됨</p>;
}
