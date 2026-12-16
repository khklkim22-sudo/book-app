// 페이지가 받은 주소 뒤 조건(searchParams)을 다시 글자로: "?from=notes&q=…". 없으면 빈 글자
// 다른 화면으로 갈 때 조건을 그대로 들고 가려고 쓴다(기록 수정 ↔ 문장 카드)
export function toQueryString(query: { [key: string]: string | string[] | undefined }): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const v of Array.isArray(value) ? value : value === undefined ? [] : [value]) sp.append(key, v);
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}
