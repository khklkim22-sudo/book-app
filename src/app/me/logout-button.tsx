"use client";

import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

// form 안에서 쓰는 로그아웃 버튼(프로필 카드 오른쪽, 테두리 있는 작은 보조 버튼 높이 44px, 확인창 없음).
// 처리 중에는 로딩 표시와 함께 다시 누를 수 없다
export function LogoutButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="secondary" size="text" className="px-3" loading={pending} disabled={pending}>
      로그아웃
    </Button>
  );
}
