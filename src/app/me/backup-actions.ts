"use server";

import { checkBackupBooks, IMPORT_FAIL_MESSAGE, NOT_BACKUP_MESSAGE, type ImportResult } from "@/lib/backup";
import { createClient } from "@/lib/supabase/server";

// 백업 파일로 되살리기 (PRD F21 3번).
// 화면이 검사한 값이라도 다시 검사한다(화면 값은 바꿔 보낼 수 있으므로). 넣기는 데이터베이스 함수 import_backup이
// 한 번에 처리한다(전부 아니면 하나도 안 함, 겹치면 건너뜀, user_id는 로그인한 나)
export async function importBackup(books: unknown): Promise<{ error: string } | { result: ImportResult }> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const checked = checkBackupBooks(books);
  if (!checked) return { error: NOT_BACKUP_MESSAGE };

  const { data, error } = await supabase.rpc("import_backup", { p_books: checked });
  if (error) {
    console.error("백업 되살리기 실패", error.message, error.code, error.details);
    // 23xxx(제약 조건)·22xxx(값 형식): 파일 값이 테이블 규칙에 맞지 않음
    const badValue = error.code?.startsWith("23") || error.code?.startsWith("22");
    return { error: badValue ? NOT_BACKUP_MESSAGE : IMPORT_FAIL_MESSAGE };
  }

  const r = data as Partial<ImportResult> | null;
  return {
    result: {
      books_added: r?.books_added ?? 0,
      books_skipped: r?.books_skipped ?? 0,
      notes_added: r?.notes_added ?? 0,
      notes_skipped: r?.notes_skipped ?? 0,
    },
  };
}
