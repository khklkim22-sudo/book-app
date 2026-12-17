import type { Metadata } from "next";
import { Suspense } from "react";

import { BottomTab } from "@/components/bottom-tab";

import { AppInfoSection } from "./app-info-section";
import { DeleteAccountButton } from "./delete-account-button";
import { MeCards, MeCardsSkeleton } from "./me-cards";
import { ProfileCard, ProfileCardSkeleton } from "./profile-card";
import { ResetRecordsButton } from "./reset-records-button";

export const metadata: Metadata = { title: "내 정보 · 독서 기록" };

// UI.md 6장 내 정보(/me): 제목, 프로필 카드, 나의 독서·오늘의 AI 사용량·앱 정보(F12),
// 로그아웃은 프로필 카드 오른쪽, 맨 아래 가운데 기록 초기화(F22)·계정 삭제 (PRD F14: 로그아웃과 계정 삭제를 떨어뜨려 잘못 누르지 않게)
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

      {/* 맨 아래 한 줄에 같은 폭으로: 기록 초기화(F22) · 계정 삭제. 테두리 보조 버튼 + danger 글자 */}
      <div className="grid grid-cols-2 gap-2">
        <ResetRecordsButton />
        <DeleteAccountButton />
      </div>

      <BottomTab />
    </main>
  );
}
