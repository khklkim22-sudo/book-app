// 백업·되살리기(PRD F21): 백업 파일(JSON)의 모양과 파일 이름.
// 내려받기는 서버(src/app/export/route.ts ?format=json), 되살리기는 F21 3번에서 이 모양을 검사해 쓴다.
// id·user_id·embedding·목표·사용 횟수는 넣지 않는다(PRD F21 Q45)

/** 이 앱의 백업 파일인지 알아보는 표시 */
export const BACKUP_APP = "reading-notes-backup";
/** 형식 번호. 파일 모양이 바뀌면 올리고, 옛 번호 파일도 읽을 수 있게 한다 */
export const BACKUP_VERSION = 1;

export type BackupNote = {
  quote: string | null;
  thought: string | null;
  page: number | null;
  source: "manual" | "photo";
  /** 기록 날짜(새벽 4시 기준) "2026-12-09" */
  record_date: string;
  emotions: string[];
  created_at: string;
};

export type BackupBook = {
  isbn: string | null;
  title: string;
  authors: string[];
  publisher: string | null;
  thumbnail_url: string | null;
  total_pages: number | null;
  status: "want" | "reading" | "done" | "stopped";
  current_page: number;
  started_at: string | null;
  finished_at: string | null;
  stopped_at: string | null;
  rating: number | null;
  one_line_review: string | null;
  created_at: string;
  /** 이 책의 기록, 기록 날짜 오래된 순 */
  notes: BackupNote[];
};

export type BackupFile = {
  app: typeof BACKUP_APP;
  version: typeof BACKUP_VERSION;
  /** 내려받은 시각(ISO) */
  exported_at: string;
  books: BackupBook[];
};

// 서버에서 읽을 칼럼(BackupBook·BackupNote와 같은 이름)
export const BACKUP_BOOK_COLUMNS =
  "isbn, title, authors, publisher, thumbnail_url, total_pages, status, current_page, started_at, finished_at, stopped_at, rating, one_line_review, created_at";
export const BACKUP_NOTE_COLUMNS = "quote, thought, page, source, record_date, emotions, created_at";

export function buildBackup(books: BackupBook[], now: Date = new Date()): BackupFile {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exported_at: now.toISOString(), books };
}

// 파일 이름: 독서기록-백업-2026-12-17.json (today = 새벽 4시 기준 오늘)
export function backupFileName(today: string): string {
  return `독서기록-백업-${today}.json`;
}
