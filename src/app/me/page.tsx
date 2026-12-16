import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";
import { ListRows } from "@/components/list-row";

import { signOut } from "./actions";
import { AppInfoSection } from "./app-info-section";
import { DeleteAccountButton } from "./delete-account-button";
import { LogoutButton } from "./logout-button";
import { MeCards, MeCardsSkeleton } from "./me-cards";
import { ProfileCard, ProfileCardSkeleton } from "./profile-card";

export const metadata: Metadata = { title: "내 정보 · 독서 기록" };

// UI.md 6장 내 정보(/me): 제목, 프로필 카드, 나의 독서·오늘의 AI 사용량·앱 정보(F12),
// '계정' 목록 줄(로그아웃), 맨 아래 가운데 계정 삭제 (PRD F14: 로그아웃과 계정 삭제를 떨어뜨려 잘못 누르지 않게)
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
        <section className="flex flex-col gap-2">
          <h2 className="text-sub text-text-sub">계정</h2>
          <ListRows>
            <form action={signOut}>
              <LogoutButton />
            </form>
          </ListRows>
        </section>
      </div>

      {/* 책 상세 "서재에서 삭제"와 같은 모양: 맨 아래 가운데 danger 텍스트 버튼 */}
      <div className="flex justify-center">
        <DeleteAccountButton />
      </div>

      <BottomTab />
    </main>
  );
}
