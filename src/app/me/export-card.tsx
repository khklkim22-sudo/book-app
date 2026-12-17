"use client";

import { useState } from "react";
import Link from "next/link";
import { DownloadIcon } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { DOWNLOAD_FAIL_MESSAGE, downloadFile } from "@/lib/download-file";
import type { ExportFormat } from "@/lib/export-notes";

// 내 정보 ③ 기록 내보내기 카드 (PRD F12, UI.md 6장 '내 정보(2단계 F12)').
// 버튼을 누르면 서버에서 파일을 받아 내려받는다. 처리 중엔 누른 버튼에 로딩 표시, 실패하면 토스트.
// 기록이 없으면 버튼 대신 안내 + [기록 추가]
export function ExportCard({ hasNotes }: { hasNotes: boolean }) {
  const [busy, setBusy] = useState<ExportFormat | null>(null);

  async function download(format: ExportFormat) {
    setBusy(format);
    try {
      await downloadFile(`/export?format=${format}`, `독서기록.${format}`);
    } catch (e) {
      console.error("기록 내보내기 실패", e);
      toast.error(DOWNLOAD_FAIL_MESSAGE);
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-subtitle">기록 내보내기</h2>
        <p className="text-sub text-text-sub">내 기록을 파일로 내려받아요.</p>
      </div>
      {hasNotes ? (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" loading={busy === "csv"} disabled={busy !== null} onClick={() => download("csv")}>
            <DownloadIcon className="size-4" aria-hidden />
            CSV
          </Button>
          <Button variant="secondary" loading={busy === "md"} disabled={busy !== null} onClick={() => download("md")}>
            <DownloadIcon className="size-4" aria-hidden />
            Markdown
          </Button>
        </div>
      ) : (
        <>
          <p className="text-body text-text-sub">아직 내보낼 기록이 없어요</p>
          <Link href="/notes/new" className={buttonVariants({ variant: "primary" })}>
            기록 추가
          </Link>
        </>
      )}
    </Card>
  );
}
