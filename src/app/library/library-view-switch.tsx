"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";

import { SegmentedControl } from "@/components/segmented-control";

import type { LibraryView } from "./view";

const OPTIONS: { value: LibraryView; label: string }[] = [
  { value: "books", label: "책" },
  { value: "notes", label: "기록" },
];

// 서재 '책 / 기록' 전환 (UI.md 5장 세그먼트, PRD Q11)
// 고르면 주소가 /library 또는 /library?view=notes 로 바뀐다(뒤로 가기 기록은 쌓지 않음).
// 새 내용이 올 때까지 기다리지 않고 버튼은 바로 바뀐다
export function LibraryViewSwitch({ view }: { view: LibraryView }) {
  const router = useRouter();
  const [shown, setShown] = useOptimistic(view);
  const [, startTransition] = useTransition();

  function change(next: LibraryView) {
    startTransition(() => {
      setShown(next);
      router.replace(next === "notes" ? "/library?view=notes" : "/library", { scroll: false });
    });
  }

  return <SegmentedControl label="서재 보기" options={OPTIONS} value={shown} onChange={change} />;
}
