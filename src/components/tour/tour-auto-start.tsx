"use client";

import { useEffect } from "react";

import { startTourIfNew } from "./tour-store";

// 홈에서 따라 하기를 자동으로 시작한다(PRD F20). 서버가 조건(첫 걸음 전 + tour_done_at 비어 있음)을 보고 그린다.
// 이 탭에서 이미 하는 중이거나 건너뛰었으면 그대로 둔다
export function TourAutoStart({ step }: { step: number }) {
  useEffect(() => {
    startTourIfNew(step);
  }, [step]);
  return null;
}
