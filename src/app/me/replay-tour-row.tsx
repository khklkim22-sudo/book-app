"use client";

import { ListRow } from "@/components/list-row";
import { restartTour } from "@/components/tour/tour-store";

// 내 정보 '앱 정보'의 "따라 하기 다시 보기 ›" (PRD F20): 책 검색 화면에서 2단계부터 다시 시작한다.
// (이미 책이 있어 홈 첫 걸음 카드가 없으므로 1단계는 건너뜀) 다시 볼 때도 담은 책·기록은 진짜로 저장된다
export function ReplayTourRow() {
  return <ListRow label="따라 하기 다시 보기" href="/library/search" onClick={() => restartTour(2)} />;
}
