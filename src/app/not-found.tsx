import Link from "next/link";
import { FileQuestionIcon } from "lucide-react";

import { EmptyState } from "@/components/screen-states";
import { buttonVariants } from "@/components/ui/button";

// 없는 주소로 들어왔을 때 (Next.js 기본 영어 404 화면 대신)
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col justify-center px-5 pt-12 pb-21">
      <EmptyState
        icon={FileQuestionIcon}
        title="페이지를 찾을 수 없어요"
        description="주소가 잘못되었거나 없어진 페이지예요."
        action={
          <Link href="/" className={buttonVariants({ variant: "primary" })}>
            홈으로
          </Link>
        }
      />
    </main>
  );
}
