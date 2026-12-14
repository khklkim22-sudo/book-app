import { isEmotion, type Emotion } from "@/lib/emotions";

export type LibraryView = "books" | "notes";

// 주소의 ?view=notes 를 읽는다. 그 밖의 값은 모두 '책'
export function readView(params: { [key: string]: string | string[] | undefined }): LibraryView {
  return params.view === "notes" ? "notes" : "books";
}

// 주소의 ?q=기록 검색어 를 읽는다. 앞뒤 빈칸은 지우고, 너무 길면 자른다
export function readNoteQuery(params: { [key: string]: string | string[] | undefined }): string {
  const q = params.q;
  return (typeof q === "string" ? q : "").trim().slice(0, 100);
}

// 주소의 ?chip=감정 칩 을 읽는다 (PRD F6). 허용된 4개(empathy·question·apply·reread)가 아니면 없음(null)
export function readNoteChip(params: { [key: string]: string | string[] | undefined }): Emotion | null {
  return isEmotion(params.chip) ? params.chip : null;
}

// 서재 '기록' 쪽 주소. 검색어·칩이 있으면 붙인다 (예: /library?view=notes&q=용기&chip=apply)
export function notesHref({ query, chip }: { query?: string; chip?: Emotion | null }): string {
  const params = new URLSearchParams({ view: "notes" });
  if (query) params.set("q", query);
  if (chip) params.set("chip", chip);
  return `/library?${params.toString()}`;
}
