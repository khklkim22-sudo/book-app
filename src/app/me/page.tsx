import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";

import { signOut } from "./actions";
import { LogoutButton } from "./logout-button";
import { ProfileCard, ProfileCardSkeleton } from "./profile-card";

export const metadata: Metadata = { title: "내 정보 · 독서 기록" };

// UI.md 6장 내 정보(/me): 제목, 프로필 카드, 로그아웃, (계정 삭제는 다음 항목)
export default function MePage() {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <h1 className="text-title">내 정보</h1>

      <Suspense fallback={<ProfileCardSkeleton />}>
        <ProfileCard />
      </Suspense>

      <form action={signOut} className="-mt-2 flex flex-col items-start">
        <LogoutButton />
      </form>

      <BottomTab />
    </main>
  );
}
