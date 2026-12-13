"use client";

import Link from "next/link";

import { ErrorState } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";

// 자기 오류 화면(error.tsx)이 없는 화면(책 검색·로그인 등)에서 예상 못 한 오류가 났을 때.
// 어느 화면에서든 뜰 수 있으므로 화면 제목은 넣지 않는다 (홈·서재·책 상세 등은 각자의 error.tsx를 쓴다)
export default function AppError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex flex-1 flex-col justify-center px-5 pt-12 pb-21">
      <ErrorState
        title="문제가 생겼어요"
        message="잠시 후 다시 시도해 주세요. 계속 안 되면 홈으로 돌아가 주세요."
        onRetry={retry}
        extraAction={
          <Link href="/" className={buttonVariants({ variant: "text" })}>
            홈으로
          </Link>
        }
      />
    </main>
  );
}
