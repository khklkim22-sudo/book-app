import Link from "next/link";
import { ChevronRightIcon, Loader2Icon } from "lucide-react";

import { cn } from "cn";

// UI.md 5장 목록 줄(2단계 F12): 높이 52px, 왼쪽 이름(body), 오른쪽 값(sub, text-sub) 또는 ›.
// href가 있으면 누를 수 있는 줄(누르는 동안 track 배경), 없으면 값만 보이는 줄.
// 줄 사이 선은 감싸는 ListRows가 그린다
// onClick: 앱 안 화면으로 옮기기 직전에 할 일(예: 따라 하기 다시 시작)
export function ListRow({
  label,
  value,
  href,
  onClick,
}: {
  label: string;
  value?: string;
  href?: string;
  onClick?: () => void;
}) {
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
    <Link href={href} className={pressClass} onClick={onClick}>
      {content}
    </Link>
  ) : (
    <a href={href} className={pressClass}>
      {content}
    </a>
  );
}

// 동작 줄(PRD F14, 예: 로그아웃): 화면을 옮기지 않고 동작만 하므로 › 없이 이름만.
// 누르는 동안 track 배경, 처리 중(loading)에는 오른쪽에 로딩 표시와 함께 다시 누를 수 없다
export function ListRowButton({
  label,
  loading = false,
  disabled,
  className,
  ...props
}: { label: string; loading?: boolean } & Omit<React.ComponentProps<"button">, "children">) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "flex h-13 w-full items-center justify-between gap-3 px-4 text-left transition-colors active:bg-track disabled:pointer-events-none",
        className
      )}
      {...props}
    >
      <span className="text-body">{label}</span>
      {loading && <Loader2Icon className="size-4 animate-spin text-text-sub" aria-hidden />}
    </button>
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
