// 기록 내보내기(PRD F12): 내 기록을 CSV·Markdown 글로 만든다. 서버(src/app/export/route.ts)에서만 쓴다.
// 데이터는 읽지 않고, 받은 기록 목록을 글로 바꾸기만 한다(화면 없이 확인하기 쉽게)
import { EMOTIONS, normalizeEmotions } from "@/lib/emotions";

export type ExportFormat = "csv" | "md";

export type ExportNote = {
  bookTitle: string;
  authors: string[];
  /** 기록 날짜(새벽 4시 기준) "2026-12-09" */
  recordDate: string;
  page: number | null;
  quote: string | null;
  thought: string | null;
  emotions: readonly unknown[] | null;
};

export function isExportFormat(value: unknown): value is ExportFormat {
  return value === "csv" || value === "md";
}

// 감정 칩 값(empathy…)을 화면 이름(공감…)으로, 정해진 순서대로
function emotionLabels(values: ExportNote["emotions"]): string[] {
  return normalizeEmotions(values).map((key) => EMOTIONS.find((e) => e.key === key)!.label);
}

// 파일 이름: 독서기록-2026-12-16.csv / .md (today = 새벽 4시 기준 오늘)
export function exportFileName(format: ExportFormat, today: string): string {
  return `독서기록-${today}.${format}`;
}

// CSV 칸 하나: 쉼표·따옴표·줄바꿈이 있으면 따옴표로 감싸고, 안의 따옴표는 두 번 쓴다
function csvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

// CSV: 칼럼 책 제목 / 저자 / 기록 날짜 / 페이지 / 밑줄 문장 / 내 생각 / 감정 칩.
// 엑셀에서 한글이 깨지지 않게 맨 앞에 UTF-8 BOM, 줄 끝은 엑셀이 좋아하는 \r\n
export function buildCsv(notes: ExportNote[]): string {
  const header = ["책 제목", "저자", "기록 날짜", "페이지", "밑줄 문장", "내 생각", "감정 칩"];
  const rows = notes.map((n) => [
    n.bookTitle,
    n.authors.join(", "),
    n.recordDate,
    n.page === null ? "" : String(n.page),
    n.quote ?? "",
    n.thought ?? "",
    emotionLabels(n.emotions).join(", "),
  ]);
  return "﻿" + [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

// Markdown: 책마다 "## 책 제목 — 저자", 그 아래 기록마다 밑줄 문장(> 인용), 내 생각, "p.142 · 2026-12-09 · 공감".
// 책 순서는 그 책의 첫 기록이 오래된 순(받은 기록 순서 그대로). notes는 기록 날짜 오래된 순으로 받는다
export function buildMarkdown(notes: ExportNote[], today: string): string {
  const books = new Map<string, ExportNote[]>();
  for (const note of notes) {
    const key = `${note.bookTitle}\u0000${note.authors.join(", ")}`;
    books.set(key, [...(books.get(key) ?? []), note]);
  }

  const parts: string[] = [`# 독서 기록`, `내보낸 날: ${today} · 기록 ${notes.length}개`];
  for (const bookNotes of books.values()) {
    const { bookTitle, authors } = bookNotes[0];
    parts.push(`## ${bookTitle}${authors.length > 0 ? ` — ${authors.join(", ")}` : ""}`);
    for (const n of bookNotes) {
      const lines: string[] = [];
      if (n.quote) lines.push(n.quote.split(/\r?\n/).map((line) => `> ${line}`).join("\n"));
      if (n.thought) lines.push(n.thought);
      const meta = [n.page === null ? null : `p.${n.page}`, n.recordDate, ...emotionLabels(n.emotions)];
      lines.push(meta.filter(Boolean).join(" · "));
      parts.push(lines.join("\n\n"));
    }
  }
  return parts.join("\n\n") + "\n";
}
