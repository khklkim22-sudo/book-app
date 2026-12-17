// 기록 내보내기 파일(PRD F12): GET /export?format=csv 또는 /export?format=md
// 백업 파일(PRD F21): GET /export?format=json — 내 책 전체 + 기록
// 서버에서 내 기록만 읽어(RLS) 파일로 보낸다. 로그인 안 했으면 proxy가 /login으로 보낸다
import {
  BACKUP_BOOK_COLUMNS,
  BACKUP_NOTE_COLUMNS,
  backupFileName,
  buildBackup,
  type BackupBook,
} from "@/lib/backup";
import { buildCsv, buildMarkdown, exportFileName, isExportFormat, type ExportNote } from "@/lib/export-notes";
import { readingDay } from "@/lib/reading-day";
import { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// 파일 응답. 한글 파일 이름은 filename*로, 옛 브라우저용 영어 이름도 함께
function fileResponse(body: string, type: string, fileName: string, asciiName: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": `${type}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Cache-Control": "no-store",
    },
  });
}

// 백업 파일: 모든 책(기록 없는 책 포함, 담은 순서) + 책마다 기록(기록 날짜 오래된 순)
async function backupResponse(supabase: Supabase): Promise<Response> {
  const { data, error } = await supabase
    .from("user_books")
    .select(`${BACKUP_BOOK_COLUMNS}, notes(${BACKUP_NOTE_COLUMNS})`)
    .order("created_at", { ascending: true })
    .order("record_date", { referencedTable: "notes", ascending: true })
    .order("created_at", { referencedTable: "notes", ascending: true });

  if (error) {
    console.error("백업 파일 만들기 실패", error.message, error.code, error.details);
    return new Response("기록을 불러오지 못했어요", { status: 500 });
  }

  const today = readingDay();
  const body = JSON.stringify(buildBackup(data as BackupBook[]), null, 2);
  return fileResponse(body, "application/json", backupFileName(today), `reading-backup-${today}.json`);
}

export async function GET(request: Request) {
  const format = new URL(request.url).searchParams.get("format");
  if (format !== "json" && !isExportFormat(format)) {
    return new Response("format은 csv, md, json만 쓸 수 있어요", { status: 400 });
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return new Response("로그인이 필요해요", { status: 401 });

  if (format === "json") return backupResponse(supabase);

  // 기록 날짜 오래된 순, 같은 날이면 먼저 쓴 기록부터. 책 제목·저자는 함께 읽는다
  const { data, error } = await supabase
    .from("notes")
    .select("quote, thought, page, record_date, created_at, emotions, user_books(title, authors)")
    .order("record_date", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("기록 내보내기 실패", error.message, error.code, error.details);
    return new Response("기록을 불러오지 못했어요", { status: 500 });
  }

  const notes: ExportNote[] = data.map((n) => {
    // 책은 기록마다 하나(외래 키). 형태가 배열로 올 수도 있어 둘 다 받는다
    const book = Array.isArray(n.user_books) ? n.user_books[0] : n.user_books;
    return {
      bookTitle: book?.title ?? "",
      authors: book?.authors ?? [],
      recordDate: n.record_date,
      page: n.page,
      quote: n.quote,
      thought: n.thought,
      emotions: n.emotions,
    };
  });

  const today = readingDay();
  const body = format === "csv" ? buildCsv(notes) : buildMarkdown(notes, today);
  const fileName = exportFileName(format, today);
  const type = format === "csv" ? "text/csv" : "text/markdown";

  return fileResponse(body, type, fileName, `reading-notes-${today}.${format}`);
}
