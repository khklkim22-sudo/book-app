export type LibraryView = "books" | "notes";

// 주소의 ?view=notes 를 읽는다. 그 밖의 값은 모두 '책'
export function readView(params: { [key: string]: string | string[] | undefined }): LibraryView {
  return params.view === "notes" ? "notes" : "books";
}
