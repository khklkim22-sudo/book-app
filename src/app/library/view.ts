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

// 서재 '기록' 쪽에서 다른 화면(책 상세·기록 수정)으로 갈 때 붙이는 주소 뒷부분.
// 고른 검색어·칩도 함께 넘겨서, 돌아올 때 그대로 남게 한다 (예: from=notes&q=용기&chip=apply)
export function fromNotesParams({ query, chip }: { query?: string; chip?: Emotion | null }): string {
  const params = new URLSearchParams({ from: "notes" });
  if (query) params.set("q", query);
  if (chip) params.set("chip", chip);
  return params.toString();
}

// 책 상세·기록 수정에서 서재 '기록' 쪽으로 돌아갈 주소. ?from=notes 로 들어오지 않았으면 null.
// 검색어·칩은 서재에서와 같은 규칙으로 다시 읽는다(허용되지 않은 값은 버림)
export function readNotesReturnHref(params: { [key: string]: string | string[] | undefined }): string | null {
  if (params.from !== "notes") return null;
  return notesHref({ query: readNoteQuery(params), chip: readNoteChip(params) });
}
