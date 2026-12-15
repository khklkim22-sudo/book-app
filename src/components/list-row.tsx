import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";

import { cn } from "cn";

// UI.md 5장 목록 줄(2단계 F12): 높이 52px, 왼쪽 이름(body), 오른쪽 값(sub, text-sub) 또는 ›.
// href가 있으면 누를 수 있는 줄(누르는 동안 track 배경), 없으면 값만 보이는 줄.
// 줄 사이 선은 감싸는 ListRows가 그린다
export function ListRow({ label, value, href }: { label: string; value?: string; href?: string }) {
  const rowClass = "flex h-13 items-center justify-between gap-3 px-4";
  if (!href) {
    return (
      <div className={rowClass}>
        <span className="text-body">{label}</span>
        {value && <span className="text-sub text-text-sub">{value}</span>}
      </div>
    );
  }
  const content = (
    <>
      <span className="text-body">{label}</span>
      <ChevronRightIcon className="size-4 text-text-sub" aria-hidden />
    </>
  );
  const pressClass = cn(rowClass, "transition-colors active:bg-track");
  // 메일 앱 등 앱 밖으로 나가는 주소는 a, 앱 안 화면은 Link
  return href.startsWith("/") ? (
    <Link href={href} className={pressClass}>
      {content}
    </Link>
  ) : (
    <a href={href} className={pressClass}>
      {content}
    </a>
  );
}

// 목록 줄을 담는 카드(안쪽 여백 좌우 16px는 줄이 가짐, 위아래 0), 줄 사이 border 1px
export function ListRows({ children }: { children: React.ReactNode }) {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
      {children}
    </div>
  );
}
