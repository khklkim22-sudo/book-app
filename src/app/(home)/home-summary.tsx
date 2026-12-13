import { Card } from "@/components/card";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { getDailyActivitySummary } from "@/lib/daily-activity";
import { countFinishedThisYear, formatHomeDate } from "./home-data";

const TITLE = "오늘도 한 줄 남겨볼까요?";

// 홈 위쪽: 날짜(새벽 4시 기준) + 제목 + 숫자 카드 3개
export async function HomeSummary() {
  // 현재 시각은 Supabase 연결(요청 시점 표시) 뒤에 읽어야 해서 차례로 불러온다. 올해 = 오늘(새벽 4시 기준)의 연도
  const summary = await getDailyActivitySummary();
  const finished = await countFinishedThisYear(summary.today.slice(0, 4));

  // 연속 기록이 끊겼을 때만 "다시 시작해 볼까요?". 기록이 한 번도 없으면 문구 없음 (DECISIONS 2026-12-13)
  const showRestart = summary.streak === 0 && summary.recordedDates.size > 0;

  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-sub text-text-sub">{formatHomeDate(summary.today)}</p>
        <h1 className="text-title">{TITLE}</h1>
      </div>

      <div className="flex flex-col gap-2">
        {/* 1차에는 눌러도 이동하지 않는다(/stats는 2단계) */}
        <div className="grid grid-cols-3 gap-2">
          <StatCard label="연속 기록" value={summary.streak} unit="일" />
          <StatCard label="이번 달 기록일" value={summary.monthDays} unit="일" />
          <StatCard label="올해 완독" value={finished} unit="권" />
        </div>
        {showRestart && <p className="text-sub text-text-sub">다시 시작해 볼까요?</p>}
      </div>
    </>
  );
}

// UI.md 5장 숫자 카드: 이름(sub) + 큰 숫자(stat)
function StatCard({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <Card className="flex flex-col gap-1">
      <p className="text-sub text-text-sub">{label}</p>
      <p>
        <span className="text-stat text-primary">{value}</span>
        <span className="ml-1 text-body">{unit}</span>
      </p>
    </Card>
  );
}

// 불러오는 동안: 제목은 그대로, 날짜·숫자 자리에 회색 자리표시
export function HomeSummarySkeleton() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <LoadingState>
          <Skeleton className="h-5 w-32" />
        </LoadingState>
        <h1 className="text-title">{TITLE}</h1>
      </div>
      <LoadingState className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <Card key={i} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-8 w-10" />
          </Card>
        ))}
      </LoadingState>
    </>
  );
}
