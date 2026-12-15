"use client";

import { useRouter } from "next/navigation";

import { BackTopBar } from "@/components/top-bar";

// 들어온 화면으로 돌아간다. 처음 연 화면이면 fallbackHref(로그인했으면 내 정보, 아니면 로그인)
export function PrivacyBackBar({ fallbackHref }: { fallbackHref: string }) {
  const router = useRouter();
  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push(fallbackHref);
  };
  return <BackTopBar onBack={goBack} backLabel="뒤로" title="개인정보 처리방침" />;
}
