import { Card } from "@/components/card";
import { ProgressBar } from "@/components/progress-bar";
import { LoadingState, Skeleton } from "@/components/screen-states";
import { StatCard } from "@/components/stat-card";
import { AI_CHAT_DAILY_LIMIT } from "@/lib/ai-chat-limit";
import { PHOTO_EXTRACT_DAILY_LIMIT } from "@/lib/photo-extract-limit";
import { readingDay } from "@/lib/reading-day";
import { createClient } from "@/lib/supabase/server";

import { BackupCard } from "./backup-card";
import { ExportCard } from "./export-card";

const DAY_MS = 24 * 60 * 60 * 1000;

// 가입한 날(새벽 4시 기준)을 1일째로 센다 (PRD F12)
function daysTogether(createdAt: string | null | undefined): number {
  if (!createdAt) return 1;
  const start = Date.parse(readingDay(new Date(createdAt)));
  const today = Date.parse(readingDay());
  return Math.max(1, Math.round((today - start) / DAY_MS) + 1);
}

// 내 정보(/me) 2단계 F12: ① 나의 독서 카드 ② 오늘의 AI 사용량 카드 ③ 기록 내보내기 카드 ③-2 백업·되살리기 카드(F21) (UI.md 6장 '내 정보(2단계 F12)')
// 모두 내 데이터만 읽는다(RLS). 불러오기 실패는 error.tsx(오류 + 다시 시도)가 보여 준다
export async function MeCards() {
  const supabase = await createClient();
  const today = readingDay();

  // head: true = 내용은 받지 않고 개수만
  const [profile, books, done, notes, chat, photo] = await Promise.all([
    supabase.from("profiles").select("created_at").maybeSingle(),
    supabase.from("user_books").select("id", { count: "exact", head: true }),
    supabase.from("user_books").select("id", { count: "exact", head: true }).eq("status", "done"),
    supabase.from("notes").select("id", { count: "exact", head: true }),
    // 오늘 쓴 횟수. 아직 안 썼으면 줄이 없다
    supabase.from("ai_chat_usage").select("count").eq("usage_date", today).maybeSingle(),
    supabase.from("photo_extract_usage").select("count").eq("usage_date", today).maybeSingle(),
  ]);

  const error = profile.error ?? books.error ?? done.error ?? notes.error ?? chat.error ?? photo.error;
  if (error) throw new Error(`내 정보 카드 불러오기 실패: ${error.message}`);

  const usages = [
    { name: "AI 질문", used: chat.data?.count ?? 0, limit: AI_CHAT_DAILY_LIMIT },
    { name: "사진 문장 추출", used: photo.data?.count ?? 0, limit: PHOTO_EXTRACT_DAILY_LIMIT },
  ];

  return (
    <>
      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-subtitle">나의 독서</h2>
          <p className="text-sub text-text-sub">함께한 지 {daysTogether(profile.data?.created_at)}일째</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <StatCard label="담은 책" value={books.count ?? 0} unit="권" />
          <StatCard label="완독" value={done.count ?? 0} unit="권" />
          <StatCard label="기록" value={notes.count ?? 0} unit="개" />
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-subtitle">오늘의 AI 사용량</h2>
        {usages.map((u) => {
          // 다 써도 경고색 없이 같은 progress 막대 (PRD F12)
          const used = Math.min(u.used, u.limit);
          return (
            <div key={u.name} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-body">{u.name}</p>
                <p className="text-sub text-text-sub">
                  {used} / {u.limit}회
                </p>
              </div>
              <ProgressBar value={(used / u.limit) * 100} label={`${u.name} 오늘 사용량`} />
            </div>
          );
        })}
        <p className="text-sub text-text-sub">매일 새벽 4시에 다시 채워져요</p>
      </Card>

      <ExportCard hasNotes={(notes.count ?? 0) > 0} />
      <BackupCard hasBooks={(books.count ?? 0) > 0} />
    </>
  );
}

// 불러오는 동안: 나의 독서·사용량 카드 자리에 회색 자리표시
export function MeCardsSkeleton() {
  return (
    <LoadingState className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <Skeleton className="h-6 w-24" />
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-19 rounded-lg" />
          ))}
        </div>
      </Card>
      <Card className="flex flex-col gap-3">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </Card>
    </LoadingState>
  );
}
