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
