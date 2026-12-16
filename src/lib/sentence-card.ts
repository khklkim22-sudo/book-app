// 문장 카드(PRD F16) 규칙. 서버(이미지 만들기)와 화면(입력창)이 함께 쓴다
// 값은 UI.md 5장 '문장 카드 이미지'

export const CARD_SIZE = 1080;
export const CARD_TEXT_MAX = 300;
export const CARD_APP_NAME = "독서 기록";

// 글자 수는 눈에 보이는 글자 기준(이모지·한글 하나 = 1)
export function cardTextLength(text: string): number {
  return Array.from(text).length;
}

const FONT_SIZES = [56, 44, 36] as const;
export const CARD_LINE_HEIGHT = 1.6;
// 1080 - 여백 96×2
const TEXT_WIDTH = 888;
// 문장이 쓸 수 있는 높이: 888 - 앱 이름 줄(28px 한 줄 약 40 + 간격 24) - 가로줄 4 - 간격 48 - 간격 48 - 책 줄(32px 한 줄) 약 46
export const CARD_TEXT_MAX_HEIGHT = 678;

// 줄 수 어림: 한글·한자 등은 글자 크기만큼, 영문·숫자·빈칸은 그 절반쯤. 낱말 단위로 줄을 바꿔 1.1배 여유
function estimateLines(text: string, size: number): number {
  return text.split("\n").reduce((sum, line) => {
    const width = Array.from(line).reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e7f ? size : size * 0.55), 0);
    return sum + Math.max(1, Math.ceil((width * 1.1) / TEXT_WIDTH));
  }, 0);
}

// 문장 길이에 따라 글자 크기 3단계: 80자 이하 56px / 81~160자 44px / 161~300자 36px
// 줄바꿈이 많아 그 크기로 넘칠 것 같으면 한 단계씩 작게(36px이 가장 작음)
export function cardFontSize(text: string): number {
  const n = cardTextLength(text);
  let i = n <= 80 ? 0 : n <= 160 ? 1 : 2;
  while (i < FONT_SIZES.length - 1 && estimateLines(text, FONT_SIZES[i]) * FONT_SIZES[i] * CARD_LINE_HEIGHT > CARD_TEXT_MAX_HEIGHT) i++;
  return FONT_SIZES[i];
}

// 가장 알맞은 글자 크기로도 문장 칸 최대 높이를 넘을 것 같은지(줄바꿈이 아주 많을 때). 넘으면 카드 아래쪽이 잘린다
// 문장 카드 화면이 입력창 아래에 "줄이 많아 카드에 다 들어가지 않아요…" 안내를 보일 때 쓴다(어림값)
export function cardTextOverflows(text: string): boolean {
  const size = cardFontSize(text);
  return estimateLines(text, size) * size * CARD_LINE_HEIGHT > CARD_TEXT_MAX_HEIGHT;
}

// 카드 문장을 줄 단위로(빈 줄도 한 줄)
export function cardLines(text: string): string[] {
  return text.split("\n");
}

// 밑줄 문장으로 처음 채울 카드 문장: 300자를 넘으면 앞 300자 + "…"
export function initialCardText(quote: string): string {
  const chars = Array.from(quote.trim());
  if (chars.length <= CARD_TEXT_MAX) return chars.join("");
  return chars.slice(0, CARD_TEXT_MAX).join("") + "…";
}

// 서버에서 받은 카드 문장 정리: 앞뒤 빈칸 빼고, 줄바꿈은 \n 하나로. 너무 길면 300자(+ "…" 1자)까지만
export function normalizeCardText(raw: string): string {
  const text = raw.replace(/\r\n?/g, "\n").trim();
  const chars = Array.from(text);
  return chars.length > CARD_TEXT_MAX + 1 ? chars.slice(0, CARD_TEXT_MAX).join("") + "…" : text;
}

// "『책 제목』 · 저자". 저자가 여럿이면 첫 사람 + " 외", 없으면 제목만
export function cardBookLine(title: string, authors: string[]): string {
  const first = authors.find((a) => a.trim() !== "")?.trim();
  if (!first) return `『${title}』`;
  return `『${title}』 · ${first}${authors.length > 1 ? " 외" : ""}`;
}
