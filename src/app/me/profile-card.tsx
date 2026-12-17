import { Card } from "@/components/card";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { createClient } from "@/lib/supabase/server";

import { signOut } from "./actions";
import { LogoutButton } from "./logout-button";

// UI.md 6장 내 정보: 프로필 카드(원형 이니셜 / 닉네임 / 이메일 / 오른쪽 끝 로그아웃)
export async function ProfileCard() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("nickname, email")
    .eq("user_id", userId ?? "")
    .maybeSingle();

  // 불러오기 실패는 error.tsx(오류 + 다시 시도)가 보여 준다
  if (error) throw new Error("프로필을 불러오지 못했어요");

  const nickname = profile?.nickname?.trim() || "이름 없음";
  const email = profile?.email;

  return (
    <Card className="flex items-center gap-4">
      <div
        aria-hidden
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-bg text-subtitle text-accent-text-strong"
      >
        {nickname.charAt(0)}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-body font-bold">{nickname}</p>
        {email && <p className="truncate text-sub text-text-sub">{email}</p>}
      </div>
      <form action={signOut} className="shrink-0">
        <LogoutButton />
      </form>
    </Card>
  );
}

// 프로필을 불러오는 동안 보이는 회색 자리표시
export function ProfileCardSkeleton() {
  return (
    <Card>
      <LoadingState className="flex items-center gap-4">
        <Skeleton className="size-12 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-40" />
        </div>
      </LoadingState>
    </Card>
  );
}
