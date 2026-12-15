import type { Metadata } from "next";

import { BottomTab } from "@/components/bottom-tab";

import { Scanner } from "./scanner";

export const metadata: Metadata = { title: "바코드 스캔 · 독서 기록" };

// 바코드 스캔(/library/scan): 책 뒷면 ISBN 바코드를 읽어 책 검색 화면으로 (PRD F8)
// 카메라는 브라우저에서만 쓸 수 있어 화면 내용은 모두 Scanner(브라우저 코드)가 그린다
export default function LibraryScanPage() {
  return (
    <main className="flex flex-col gap-4 px-5 pt-12 pb-21">
      <Scanner />
      <BottomTab />
    </main>
  );
}
