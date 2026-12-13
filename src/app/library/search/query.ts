export type SearchParams = { [key: string]: string | string[] | undefined };

// 주소의 ?q=검색어 를 읽는다. 앞뒤 빈칸은 지우고, 너무 길면 자른다
export function readQuery(params: SearchParams): string {
  const q = params.q;
  return (typeof q === "string" ? q : "").trim().slice(0, 100);
}
