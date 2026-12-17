"use client";

import { useState } from "react";
import { DownloadIcon } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/card";
import { Button } from "@/components/ui/button";
import { DOWNLOAD_FAIL_MESSAGE, downloadFile } from "@/lib/download-file";

// 내 정보 ③-2 백업·되살리기 카드 (PRD F21, UI.md 6장 '내 정보(2단계 F12)' ③-2).
// [백업 파일 내려받기]: 서버(/export?format=json)가 내 책 전체 + 기록을 JSON 파일로 보낸다.
// 책이 없으면 버튼 대신 안내. [백업 파일로 되살리기]는 F21 3번에서 추가
export function BackupCard({ hasBooks }: { hasBooks: boolean }) {
  const [busy, setBusy] = useState(false);

  async function downloadBackup() {
    setBusy(true);
    try {
      await downloadFile("/export?format=json", "독서기록-백업.json");
    } catch (e) {
      console.error("백업 파일 내려받기 실패", e);
      toast.error(DOWNLOAD_FAIL_MESSAGE);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-subtitle">백업·되살리기</h2>
        <p className="text-sub text-text-sub">서재와 기록을 파일로 보관하고, 그 파일로 되살려요.</p>
      </div>
      <div className="flex flex-col gap-2">
        {hasBooks ? (
          <Button variant="secondary" loading={busy} disabled={busy} onClick={downloadBackup}>
            <DownloadIcon className="size-4" aria-hidden />
            백업 파일 내려받기
          </Button>
        ) : (
          <p className="text-body text-text-sub">아직 백업할 책이 없어요</p>
        )}
      </div>
    </Card>
  );
}
