"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DownloadIcon, UploadIcon } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/card";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  BACKUP_MAX_BYTES,
  IMPORT_FAIL_MESSAGE,
  importResultMessage,
  NOT_BACKUP_MESSAGE,
  parseBackupText,
  TOO_LARGE_MESSAGE,
  type BackupBook,
} from "@/lib/backup";
import { callAction } from "@/lib/call-action";
import { DOWNLOAD_FAIL_MESSAGE, downloadFile } from "@/lib/download-file";

import { importBackup } from "./backup-actions";

// 내 정보 ③-2 백업·되살리기 카드 (PRD F21, UI.md 6장 '내 정보(2단계 F12)' ③-2).
// [백업 파일 내려받기]: 서버(/export?format=json)가 내 책 전체 + 기록을 JSON 파일로 보낸다. 책이 없으면 버튼 대신 안내.
// [백업 파일로 되살리기]: 파일 고르기 → 이 화면에서 검사·개수 세기 → 확인창 → Server Action → 결과 토스트.
// 파일은 어디에도 저장하지 않는다
export function BackupCard({ hasBooks }: { hasBooks: boolean }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"download" | "restore" | null>(null);
  // 고른 파일의 검사된 책 목록. 있으면 확인창이 열린다
  const [picked, setPicked] = useState<BackupBook[] | null>(null);

  async function downloadBackup() {
    setBusy("download");
    try {
      await downloadFile("/export?format=json", "독서기록-백업.json");
    } catch (e) {
      console.error("백업 파일 내려받기 실패", e);
      toast.error(DOWNLOAD_FAIL_MESSAGE);
    } finally {
      setBusy(null);
    }
  }

  async function onFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // 같은 파일을 다시 골라도 바뀜이 일어나게 비워 둔다
    e.target.value = "";
    if (!file) return;
    if (file.size > BACKUP_MAX_BYTES) {
      toast.error(TOO_LARGE_MESSAGE);
      return;
    }
    setBusy("restore");
    try {
      const books = parseBackupText(await file.text());
      if (!books) {
        toast.error(NOT_BACKUP_MESSAGE);
        return;
      }
      if (books.length === 0) {
        toast("새로 가져올 책·기록이 없어요. 파일에 책이 없어요.");
        return;
      }
      setPicked(books);
    } catch (err) {
      console.error("백업 파일 읽기 실패", err);
      toast.error(NOT_BACKUP_MESSAGE);
    } finally {
      setBusy(null);
    }
  }

  async function restore() {
    if (!picked) return;
    setBusy("restore");
    try {
      const res = await callAction(importBackup(picked));
      if ("error" in res) {
        toast.error(res.error ?? IMPORT_FAIL_MESSAGE);
        return;
      }
      toast.success(importResultMessage(res.result));
      router.refresh(); // 나의 독서 숫자 등에 바로 반영
    } finally {
      setBusy(null);
      setPicked(null);
    }
  }

  const noteCount = picked?.reduce((sum, b) => sum + b.notes.length, 0) ?? 0;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-subtitle">백업·되살리기</h2>
        <p className="text-sub text-text-sub">서재와 기록을 파일로 보관하고, 그 파일로 되살려요.</p>
      </div>
      <div className="flex flex-col gap-2">
        {hasBooks ? (
          <Button
            variant="secondary"
            loading={busy === "download"}
            disabled={busy !== null}
            onClick={downloadBackup}
          >
            <DownloadIcon className="size-4" aria-hidden />
            백업 파일 내려받기
          </Button>
        ) : (
          <p className="text-body text-text-sub">아직 백업할 책이 없어요</p>
        )}
        <Button
          variant="secondary"
          loading={busy === "restore"}
          disabled={busy !== null}
          onClick={() => fileInput.current?.click()}
        >
          <UploadIcon className="size-4" aria-hidden />
          백업 파일로 되살리기
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={onFilePicked}
        />
      </div>

      <ConfirmDialog
        open={picked !== null}
        onOpenChange={(open) => !open && setPicked(null)}
        title={`책 ${picked?.length ?? 0}권, 기록 ${noteCount}개를 가져올까요?`}
        description="이미 있는 책·기록은 건너뛰어요."
        confirmLabel="가져오기"
        confirmVariant="primary"
        onConfirm={restore}
      />
    </Card>
  );
}
