import { ListRow, ListRows } from "@/components/list-row";
import { APP_VERSION, CONTACT_EMAIL } from "@/lib/app-info";

import { ReplayTourRow } from "./replay-tour-row";

// 내 정보 ④ 앱 정보 (UI.md 6장 '내 정보(2단계 F12)'): 소제목 + 목록 줄 카드.
// 맨 위 "따라 하기 다시 보기"(PRD F20). 문의 메일이 아직 없으면 '문의하기'는 누를 수 없고 "준비 중"
export function AppInfoSection() {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sub text-text-sub">앱 정보</h2>
      <ListRows>
        <ReplayTourRow />
        <ListRow label="개인정보 처리방침" href="/privacy" />
        {CONTACT_EMAIL ? (
          <ListRow label="문의하기" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[독서 기록] 문의")}`} />
        ) : (
          <ListRow label="문의하기" value="준비 중" />
        )}
        <ListRow label="앱 버전" value={APP_VERSION} />
      </ListRows>
    </section>
  );
}
