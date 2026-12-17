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
  /** 만든 시각. 없으면 가져올 때 지금 시각 */
  created_at: string | null;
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
  created_at: string | null;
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

// ── 되살리기(F21 3번): 백업 파일 검사 ──
// 화면(파일을 고른 뒤 확인창 전)과 서버(Server Action, 화면 값을 믿지 않음) 둘 다 쓴다.
// 규칙은 테이블 제약 조건과 같게 맞춘다. 하나라도 어긋나면 null(= 이 앱의 백업 파일이 아님, 아무것도 넣지 않음)

/** 고를 수 있는 파일 크기. Vercel 서버가 한 번에 받는 크기(4.5MB)보다 작게 */
export const BACKUP_MAX_BYTES = 4 * 1024 * 1024;

// 알림 문구 (PRD F21 상태)
export const NOT_BACKUP_MESSAGE = "이 앱의 백업 파일이 아니에요. 내 정보에서 내려받은 .json 파일을 골라 주세요.";
export const TOO_LARGE_MESSAGE = "파일이 너무 커요. 4MB까지 가져올 수 있어요.";
export const IMPORT_FAIL_MESSAGE = "가져오지 못했어요. 다시 시도해 주세요.";

const STATUSES = ["want", "reading", "done", "stopped"] as const;
const SOURCES = ["manual", "photo"] as const;
const EMOTION_VALUES = ["empathy", "question", "apply", "reread"];

class Invalid extends Error {}
function fail(): never {
  throw new Invalid();
}

type Obj = Record<string, unknown>;
function obj(v: unknown): Obj {
  return v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : fail();
}
function arr(v: unknown): unknown[] {
  return Array.isArray(v) ? v : fail();
}
// 비워 둘 수 있는 칸: 없거나 null이면 null
function optional<T>(v: unknown, check: (v: unknown) => T): T | null {
  return v === undefined || v === null ? null : check(v);
}
function nonEmptyText(v: unknown): string {
  return typeof v === "string" && v.trim() !== "" ? v : fail();
}
function text(v: unknown): string {
  return typeof v === "string" ? v : fail();
}
function int(v: unknown, min: number, max = Number.MAX_SAFE_INTEGER): number {
  return typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : fail();
}
// 날짜 "2026-12-09" (실제로 있는 날짜만)
function date(v: unknown): string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) fail();
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v ? v : fail();
}
// 시각(ISO). 없으면 null → 데이터베이스가 지금 시각으로 채움
function timestamp(v: unknown): string {
  return typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : fail();
}
function oneOf<T extends string>(v: unknown, values: readonly T[]): T {
  return values.includes(v as T) ? (v as T) : fail();
}

function checkNote(v: unknown): BackupNote {
  const n = obj(v);
  const quote = optional(n.quote, nonEmptyText);
  const thought = optional(n.thought, nonEmptyText);
  if (quote === null && thought === null) fail(); // 밑줄 문장·내 생각 중 하나는 있어야 함
  const emotions = arr(n.emotions ?? []).map((e) => oneOf(e, EMOTION_VALUES));
  if (new Set(emotions).size !== emotions.length) fail(); // 같은 칩 두 번 금지
  return {
    quote,
    thought,
    page: optional(n.page, (p) => int(p, 1)),
    source: n.source === undefined ? "manual" : oneOf(n.source, SOURCES),
    record_date: date(n.record_date),
    emotions,
    created_at: optional(n.created_at, timestamp),
  };
}

function checkBook(v: unknown): BackupBook {
  const b = obj(v);
  const totalPages = optional(b.total_pages, (p) => int(p, 1));
  return {
    isbn: optional(b.isbn, nonEmptyText),
    title: nonEmptyText(b.title),
    authors: arr(b.authors ?? []).map(text),
    publisher: optional(b.publisher, text),
    thumbnail_url: optional(b.thumbnail_url, text),
    total_pages: totalPages,
    status: oneOf(b.status, STATUSES),
    current_page: b.current_page === undefined ? 0 : int(b.current_page, 0, totalPages ?? undefined),
    started_at: optional(b.started_at, date),
    finished_at: optional(b.finished_at, date),
    stopped_at: optional(b.stopped_at, date),
    rating: optional(b.rating, (r) => int(r, 1, 5)),
    // 한줄평 100자까지(데이터베이스 char_length와 같게 글자 단위로 셈)
    one_line_review: optional(b.one_line_review, (r) => (typeof r === "string" && r !== "" && [...r].length <= 100 ? r : fail())),
    created_at: optional(b.created_at, timestamp),
    notes: arr(b.notes ?? []).map(checkNote),
  };
}

/** 백업 파일의 books 목록 검사. 맞으면 깨끗하게 다시 만든 목록(모르는 칸은 버림), 아니면 null */
export function checkBackupBooks(books: unknown): BackupBook[] | null {
  try {
    return arr(books).map(checkBook);
  } catch (e) {
    if (e instanceof Invalid) return null;
    throw e;
  }
}

/** 파일 글 전체 검사: JSON인지, 이 앱 표시·형식 번호, books 목록 */
export function parseBackupText(content: string): BackupBook[] | null {
  let data: unknown;
  try {
    data = JSON.parse(content);
  } catch {
    return null;
  }
  if (data === null || typeof data !== "object") return null;
  const file = data as Obj;
  if (file.app !== BACKUP_APP || file.version !== BACKUP_VERSION) return null;
  return checkBackupBooks(file.books);
}

export type ImportResult = {
  books_added: number;
  books_skipped: number;
  notes_added: number;
  notes_skipped: number;
};

// 결과 알림 문구: "책 3권, 기록 20개를 가져왔어요" (+ 건너뛴 것이 있으면 덧붙임)
export function importResultMessage(r: ImportResult): string {
  if (r.books_added === 0 && r.notes_added === 0) return "새로 가져올 책·기록이 없어요. 모두 이미 있어요.";
  const added = [r.books_added > 0 ? `책 ${r.books_added}권` : null, r.notes_added > 0 ? `기록 ${r.notes_added}개` : null]
    .filter(Boolean)
    .join(", ");
  // 마지막 말이 '권'이면 '을', '개'면 '를'
  const particle = r.notes_added > 0 ? "를" : "을";
  const skipped = r.notes_skipped > 0 ? ` 이미 있던 기록 ${r.notes_skipped}개는 건너뛰었어요.` : "";
  return `${added}${particle} 가져왔어요.${skipped}`;
}
