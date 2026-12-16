import "server-only";

// 문장 카드 이미지용 Noto Sans KR(PRD F16). 카드에 쓰인 글자만 Google Fonts에서 받는다
// (한글 글꼴 전체는 수 MB라 next/og 크기 한도를 넘는다)
// 브라우저 표시(User-Agent) 없이 CSS를 받으면 Google이 next/og가 읽을 수 있는 ttf 주소를 준다

export type CardFont = { name: string; data: ArrayBuffer; weight: 400 | 500 | 700; style: "normal" };

const FAMILY = "Noto Sans KR";

export async function loadCardFont(text: string, weight: CardFont["weight"]): Promise<CardFont> {
  // 같은 글자는 한 번만, 빈칸·줄바꿈은 뺀다
  const chars = Array.from(new Set(Array.from(text.replace(/\s/g, "")))).join("");
  const cssUrl =
    `https://fonts.googleapis.com/css2?family=${encodeURIComponent(FAMILY)}:wght@${weight}` +
    `&text=${encodeURIComponent(chars)}`;

  const cssRes = await fetch(cssUrl, { signal: AbortSignal.timeout(10_000) });
  if (!cssRes.ok) throw new Error(`글꼴 CSS 받기 실패 ${cssRes.status}`);
  const css = await cssRes.text();

  const src = css.match(/src:\s*url\(([^)]+)\)\s*format\(['"]?(truetype|opentype)['"]?\)/);
  if (!src) throw new Error("글꼴 주소를 찾지 못함");

  const fontRes = await fetch(src[1], { signal: AbortSignal.timeout(10_000) });
  if (!fontRes.ok) throw new Error(`글꼴 파일 받기 실패 ${fontRes.status}`);

  return { name: FAMILY, data: await fontRes.arrayBuffer(), weight, style: "normal" };
}
