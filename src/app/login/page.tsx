import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LoginButtons } from "./login-buttons";

export const metadata: Metadata = { title: "로그인 · 독서 기록" };

// UI.md 6장 로그인 화면: 앱 소개 + 카카오(·구글) 로그인 버튼. 하단 탭 없음
export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col px-5 pb-8">
      <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
        {/* 앱 이름은 아직 미정(임시) */}
        <h1 className="text-title">독서 기록</h1>
        <p className="text-body text-text-sub">읽은 책과 밑줄 문장을 한곳에</p>
      </div>
      <Suspense>
        <LoginButtons />
      </Suspense>
      {/* PRD F12: 로그인 전에도 처리방침을 볼 수 있게 */}
      <Link
        href="/privacy"
        className="mt-2 flex h-11 items-center justify-center self-center rounded-lg px-2 text-sub text-text-sub active:bg-track"
      >
        개인정보 처리방침
      </Link>
    </main>
  );
}
