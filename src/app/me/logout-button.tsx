"use client";

import { useFormStatus } from "react-dom";

import { ListRowButton } from "@/components/list-row";

// form 안에서 쓰는 로그아웃 줄('계정' 목록 줄 카드, PRD F14). 처리 중에는 로딩 표시와 함께 다시 누를 수 없다
export function LogoutButton() {
  const { pending } = useFormStatus();
  return <ListRowButton type="submit" label="로그아웃" loading={pending} />;
}
