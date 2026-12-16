import { CalendarCheck, CalendarHeart, Highlighter, Library, Lock, type LucideIcon } from "lucide-react";

import { Card } from "@/components/card";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { getBadges, type Badge, type BadgeKey } from "@/lib/badges";

// 독서 기록표의 배지 카드 (PRD F18, UI.md 5장 '배지')
// 4열: 얻음 = accent-bg 원 + 아이콘 + "달성" / 못 얻음 = track 원 + 자물쇠 + "4 / 7일". 누를 수 없음, 경고색 없음
const BADGE_ICONS: Record<BadgeKey, LucideIcon> = {
  streak7: CalendarCheck,
  quotes100: Highlighter,
  streak30: CalendarHeart,
  month5: Library,
};

export async function StatsBadges() {
  const badges = await getBadges();

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-subtitle">배지</h2>
      <ul className="grid grid-cols-4 gap-2">
        {badges.map((badge) => (
          <BadgeItem key={badge.key} badge={badge} />
        ))}
      </ul>
    </Card>
  );
}

function BadgeItem({ badge }: { badge: Badge }) {
  const Icon = badge.earned ? BADGE_ICONS[badge.key] : Lock;

  return (
    <li className="flex min-w-0 flex-col items-center text-center">
      <span
        className={
          badge.earned
            ? "flex size-12 items-center justify-center rounded-full bg-accent-bg text-accent-text"
            : "flex size-12 items-center justify-center rounded-full bg-track text-text-sub"
        }
      >
        <Icon className="size-6" aria-hidden />
      </span>
      <span className="mt-2 w-full truncate text-sub text-text">{badge.name}</span>
      {badge.earned ? (
        <span className="mt-0.5 text-sub font-bold text-primary">달성</span>
      ) : (
        <span className="mt-0.5 text-sub text-text-sub">
          <span className="sr-only">아직 못 얻음, </span>
          {badge.value} / {badge.goal}
          {badge.unit}
        </span>
      )}
    </li>
  );
}

// 불러오는 동안: 제목 + 원 4개 자리에 회색 자리표시
export function StatsBadgesSkeleton() {
  return (
    <Card>
      <LoadingState className="flex flex-col gap-4">
        <Skeleton className="h-6 w-12" />
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <Skeleton className="size-12 rounded-full" />
              <Skeleton className="h-4 w-14" />
            </div>
          ))}
        </div>
      </LoadingState>
    </Card>
  );
}
