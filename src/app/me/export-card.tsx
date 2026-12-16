"use client";

import { useState } from "react";
import Link from "next/link";
import { DownloadIcon } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/card";
import { Button, buttonVariants } from "@/components/ui/button";
import type { ExportFormat } from "@/lib/export-notes";

const FAIL_MESSAGE = "파일을 만들지 못했어요. 다시 시도해 주세요.";

// 서버(/export)가 보내 준 이름. 없으면 기본 이름
function fileNameFrom(res: Response, format: ExportFormat): string {
  const match = /filename\*=UTF-8''([^;]+)/.exec(res.headers.get("Content-Disposition") ?? "");
  return match ? decodeURIComponent(match[1]) : `독서기록.${format}`;
}

// 내 정보 ③ 기록 내보내기 카드 (PRD F12, UI.md 6장 '내 정보(2단계 F12)').
// 버튼을 누르면 서버에서 파일을 받아 내려받는다. 처리 중엔 누른 버튼에 로딩 표시, 실패하면 토스트.
// 기록이 없으면 버튼 대신 안내 + [기록 추가]
export function ExportCard({ hasNotes }: { hasNotes: boolean }) {
  const [busy, setBusy] = useState<ExportFormat | null>(null);

  async function download(format: ExportFormat) {
    setBusy(format);
    try {
      const res = await fetch(`/export?format=${format}`, { cache: "no-store" });
      // 로그인이 풀려 /login으로 넘어간 경우도 실패로 본다
      if (!res.ok || res.redirected) throw new Error(`내보내기 응답 ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileNameFrom(res, format);
      document.body.appendChild(a);
      a.click();
      a.remove();
      // 휴대폰이 파일을 다 받을 시간을 준 뒤 정리
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      console.error("기록 내보내기 실패", e);
      toast.error(FAIL_MESSAGE);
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
            CSV로 내려받기
          </Button>
          <Button variant="secondary" loading={busy === "md"} disabled={busy !== null} onClick={() => download("md")}>
            <DownloadIcon className="size-4" aria-hidden />
            Markdown으로 내려받기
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
