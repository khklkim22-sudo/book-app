// 카카오 책 검색. 비밀 키(KAKAO_REST_API_KEY)를 쓰므로 서버에서만 부른다.
// 브라우저 코드에서 이 파일을 불러오면 빌드가 실패하도록 막는다.
import "server-only";

// 앱에서 쓰는 책 검색 결과 한 권 (카카오의 공개 정보만. PRD F2)
export type BookSearchResult = {
  /** 13자리 ISBN, 없으면 10자리, 둘 다 없으면 null */
  isbn: string | null;
  title: string;
  authors: string[];
  publisher: string | null;
  /** 표지 이미지 주소. 없으면 null(회색 상자 + 책 아이콘으로 표시) */
  thumbnailUrl: string | null;
};

// 카카오 응답 중 쓰는 칸만 (https://developers.kakao.com/docs/latest/ko/daum-search/dev-guide#search-book)
type KakaoBookDocument = {
  title: string;
  authors: string[];
  publisher: string;
  isbn: string;
  thumbnail: string;
};

/** 한 번에 보여 줄 검색 결과 수 */
export const SEARCH_SIZE = 20;

// 카카오는 ISBN을 "10자리 13자리"처럼 띄어 쓴 한 줄로 준다. 한쪽만 있거나 비어 있기도 하다
export function pickIsbn(raw: string): string | null {
  const parts = raw.split(" ").map((p) => p.trim());
  return parts.find((p) => p.length === 13) ?? parts.find((p) => p.length === 10) ?? null;
}

// 표지 주소는 https만 쓴다(http 이미지는 휴대폰 브라우저가 막을 수 있음)
function pickThumbnail(raw: string): string | null {
  return raw.startsWith("https://") ? raw : null;
}

// 검색어가 ISBN이면 숫자만 남겨 돌려준다(아니면 null). 바코드로 읽은 값, 직접 입력한 값 모두 (PRD F8)
// 10자리(마지막은 X일 수 있음) 또는 13자리. 사이의 '-'와 빈칸은 무시한다
export function toIsbn(query: string): string | null {
  const compact = query.replace(/[-\s]/g, "").toUpperCase();
  return /^(\d{9}[\dX]|\d{13})$/.test(compact) ? compact : null;
}

export async function searchBooks(query: string): Promise<BookSearchResult[]> {
  const key = process.env.KAKAO_REST_API_KEY;
  if (!key) throw new Error("KAKAO_REST_API_KEY가 비어 있습니다");

  const url = new URL("https://dapi.kakao.com/v3/search/book");
  // ISBN이면 카카오에 ISBN 칸에서만 찾게 한다(숫자가 제목에 들어간 다른 책이 섞이지 않음)
  const isbn = toIsbn(query);
  if (isbn) {
    url.searchParams.set("query", isbn);
    url.searchParams.set("target", "isbn");
  } else {
    url.searchParams.set("query", query);
  }
  url.searchParams.set("size", String(SEARCH_SIZE));

  const res = await fetch(url, {
    headers: { Authorization: `KakaoAK ${key}` },
    // 5초 안에 답이 없으면 실패로 보고 '다시 시도'를 보여 준다
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`카카오 책 검색 실패: HTTP ${res.status}`);

  const data: { documents: KakaoBookDocument[] } = await res.json();
  return data.documents
    .filter((d) => d.title.trim() !== "")
    .map((d) => ({
      isbn: pickIsbn(d.isbn),
      title: d.title.trim(),
      authors: d.authors.filter((a) => a.trim() !== ""),
      publisher: d.publisher.trim() || null,
      thumbnailUrl: pickThumbnail(d.thumbnail),
    }));
}

// 책 소개 글자 수 상한. 카카오 소개는 보통 짧지만 혹시 긴 글이 와도 Claude에 보내는 양을 묶어 둔다
const MAX_INTRO = 1000;

// 카카오 책 소개(contents) 한 개 (PRD F23 AI 대화). ISBN으로만 찾는다(제목으로 찾으면 다른 책이 걸릴 수 있음).
// 실패·시간 초과·소개 없음이면 null: AI 대화는 책 소개 없이 계속한다
export async function getBookIntro(isbn: string): Promise<string | null> {
  const key = process.env.KAKAO_REST_API_KEY;
  const compact = toIsbn(isbn);
  if (!key || !compact) return null;

  const url = new URL("https://dapi.kakao.com/v3/search/book");
  url.searchParams.set("query", compact);
  url.searchParams.set("target", "isbn");
  url.searchParams.set("size", "1");

  try {
    const res = await fetch(url, {
      headers: { Authorization: `KakaoAK ${key}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error("카카오 책 소개 실패: HTTP", res.status);
      return null;
    }
    const data: { documents: { contents?: string }[] } = await res.json();
    const intro = data.documents[0]?.contents?.trim() ?? "";
    return intro === "" ? null : intro.slice(0, MAX_INTRO);
  } catch (error) {
    console.error("카카오 책 소개 실패", error);
    return null;
  }
}
