import { StatCard, StatCardsSkeleton } from "@/components/stat-card";
import { getDailyActivitySummary } from "@/lib/daily-activity";

// 독서 기록표 숫자 카드 3개: 연속 기록 / 최장 기록 / 기록한 날(지금까지 전체) (PRD F7)
// 연속 기록은 홈과 같은 계산(새벽 4시 기준, 오늘 아직 안 썼으면 어제까지)
export async function StatsSummary() {
  const { streak, longestStreak, totalDays } = await getDailyActivitySummary();

  // 홈과 같은 규칙: 연속 기록이 끊겼을 때만 "다시 시작해 볼까요?", 기록이 한 번도 없으면 문구 없음
  const showRestart = streak === 0 && totalDays > 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-3 gap-2">
        <StatCard label="연속 기록" value={streak} unit="일" />
        <StatCard label="최장 기록" value={longestStreak} unit="일" />
        <StatCard label="기록한 날" value={totalDays} unit="일" />
      </div>
      {showRestart && <p className="text-sub text-text-sub">다시 시작해 볼까요?</p>}
    </div>
  );
}

export function StatsSummarySkeleton() {
  return <StatCardsSkeleton />;
}
