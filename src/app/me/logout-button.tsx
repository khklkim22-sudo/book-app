"use client";

import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

// form 안에서 쓰는 로그아웃 버튼. 처리 중에는 로딩 표시와 함께 다시 누를 수 없다
export function LogoutButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="text" size="text" className="text-text-sub" loading={pending}>
      로그아웃
    </Button>
  );
}
