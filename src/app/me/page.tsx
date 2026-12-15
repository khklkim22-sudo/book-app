import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";

import { signOut } from "./actions";
import { AppInfoSection } from "./app-info-section";
import { DeleteAccountButton } from "./delete-account-button";
import { LogoutButton } from "./logout-button";
import { MeCards, MeCardsSkeleton } from "./me-cards";
import { ProfileCard, ProfileCardSkeleton } from "./profile-card";

export const metadata: Metadata = { title: "내 정보 · 독서 기록" };

// UI.md 6장 내 정보(/me): 제목, 프로필 카드, 나의 독서·오늘의 AI 사용량·앱 정보(F12), 로그아웃, 계정 삭제
export default function MePage() {
  return (
    <main className="flex flex-col gap-6 px-5 pt-12 pb-21">
      <h1 className="text-title">내 정보</h1>

      <div className="flex flex-col gap-4">
        <Suspense fallback={<ProfileCardSkeleton />}>
          <ProfileCard />
        </Suspense>
        <Suspense fallback={<MeCardsSkeleton />}>
          <MeCards />
        </Suspense>
        <AppInfoSection />
      </div>

      <div className="-mt-2 flex flex-col items-start">
        <form action={signOut}>
          <LogoutButton />
        </form>
        <DeleteAccountButton />
      </div>

      <BottomTab />
    </main>
  );
}
