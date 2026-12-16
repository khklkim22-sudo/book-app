import "server-only";

// 문장 카드 PNG 그리기(PRD F16). 값은 UI.md 5장 '문장 카드 이미지'
import { ImageResponse } from "next/og";

import { loadCardFont } from "@/lib/card-font";
import {
  CARD_APP_NAME,
  CARD_SIZE,
  CARD_LINE_HEIGHT,
  CARD_TEXT_MAX_HEIGHT,
  cardFontSize,
  cardLines,
} from "@/lib/sentence-card";

// 색은 UI.md 2장 이름(globals.css와 같은 값). 이미지 안에서는 CSS 변수를 못 써서 값으로 적는다
const ACCENT_BG = "#e1f5ee";
const ACCENT_TEXT = "#085041";
const ACCENT_TEXT_STRONG = "#04342c";
const PADDING = 96;
// 앱 이름 줄과 그 위 내용 사이(sentence-card.ts의 CARD_TEXT_MAX_HEIGHT 계산과 같음)
const APP_NAME_GAP = 24;

// text: 카드 문장(정리된 것), bookLine: "『제목』 · 저자"
export async function renderSentenceCard(text: string, bookLine: string): Promise<Response> {
  const fontSize = cardFontSize(text);

  let fonts;
  try {
    // 굵기마다 그 굵기로 쓰인 글자만 받는다: 문장 500, 책 줄 400, 앱 이름 700
    fonts = await Promise.all([
      loadCardFont(text, 500),
      loadCardFont(bookLine + "…", 400),
      loadCardFont(CARD_APP_NAME, 700),
    ]);
  } catch (e) {
    console.error("문장 카드 글꼴 받기 실패", e instanceof Error ? e.message : e);
    return new Response("글꼴을 받지 못했어요", { status: 502 });
  }

  try {
    // 끝까지 다 그린 뒤 보낸다. 그리다가 실패하면 빈 그림 대신 이유를 글자로 보낼 수 있게
    const image = new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            padding: PADDING,
            backgroundColor: ACCENT_BG,
            fontFamily: "Noto Sans KR",
          }}
        >
          {/* 가로줄·문장·책 줄은 앱 이름 줄 위 공간의 위아래 가운데. 넘쳐도 앱 이름과 겹치지 않는다 */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flexGrow: 1,
              minHeight: 0,
              overflow: "hidden",
            }}
          >
            <div style={{ width: 64, height: 4, flexShrink: 0, backgroundColor: ACCENT_TEXT, marginBottom: 48 }} />
            {/* 줄바꿈은 줄마다 따로 그린다(빈 줄은 한 줄 높이). 아주 드물게 넘치면 카드 밖으로 나가지 않게 자른다 */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flexShrink: 0,
                maxHeight: CARD_TEXT_MAX_HEIGHT,
                overflow: "hidden",
                fontSize,
                fontWeight: 500,
                lineHeight: CARD_LINE_HEIGHT,
                color: ACCENT_TEXT_STRONG,
                wordBreak: "keep-all",
              }}
            >
              {cardLines(text).map((line, i) => (
                <div key={i} style={{ display: "flex", flexShrink: 0, minHeight: fontSize * CARD_LINE_HEIGHT }}>
                  {line}
                </div>
              ))}
            </div>
            <div
              style={{
                display: "block",
                flexShrink: 0,
                marginTop: 48,
                fontSize: 32,
                fontWeight: 400,
                color: ACCENT_TEXT,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {bookLine}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              flexShrink: 0,
              marginTop: APP_NAME_GAP,
              fontSize: 28,
              lineHeight: 1.4,
              fontWeight: 700,
              color: ACCENT_TEXT,
            }}
          >
            {CARD_APP_NAME}
          </div>
        </div>
      ),
      {
        width: CARD_SIZE,
        height: CARD_SIZE,
        fonts,
      },
    );
    const png = await image.arrayBuffer();
    if (png.byteLength === 0) throw new Error("빈 그림");
    return new Response(png, {
      headers: { "Content-Type": "image/png", "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    console.error("문장 카드 만들기 실패", reason);
    // 개발 서버에서만 자세한 이유를 함께 보여 준다
    const detail = process.env.NODE_ENV === "development" ? `\n${reason}` : "";
    return new Response(`카드를 만들지 못했어요${detail}`, { status: 500 });
  }
}
