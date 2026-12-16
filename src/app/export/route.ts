// 기록 내보내기 파일(PRD F12): GET /export?format=csv 또는 /export?format=md
// 서버에서 내 기록만 읽어(RLS) 파일로 보낸다. 로그인 안 했으면 proxy가 /login으로 보낸다
import { buildCsv, buildMarkdown, exportFileName, isExportFormat, type ExportNote } from "@/lib/export-notes";
import { readingDay } from "@/lib/reading-day";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const format = new URL(request.url).searchParams.get("format");
  if (!isExportFormat(format)) {
    return new Response("format은 csv 또는 md만 쓸 수 있어요", { status: 400 });
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return new Response("로그인이 필요해요", { status: 401 });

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

  return new Response(body, {
    headers: {
      "Content-Type": `${type}; charset=utf-8`,
      // 한글 파일 이름은 filename*로, 옛 브라우저용 영어 이름도 함께
      "Content-Disposition": `attachment; filename="reading-notes-${today}.${format}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Cache-Control": "no-store",
    },
  });
}
