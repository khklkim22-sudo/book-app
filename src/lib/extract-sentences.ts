// 사진 문장 추출. Claude API 키(ANTHROPIC_API_KEY)를 쓰므로 서버에서만 부른다.
// 브라우저 코드에서 이 파일을 불러오면 빌드가 실패하도록 막는다.
// 사진은 메모리에서 Claude로 보내기만 하고 어디에도 저장하지 않는다 (PRD F3)
import "server-only";

import Anthropic from "@anthropic-ai/sdk";

// TECH_STACK.md: 사진 문장 추출은 Claude Haiku 5.5
const MODEL = "claude-haiku-5-5";

export type ExtractResult =
  | { ok: true; sentences: string[]; page: number | null }
  | { ok: false; reason: "no_text" | "failed" };

const PROMPT = `이 사진은 책의 한 페이지입니다.
페이지 본문에 인쇄된 문장을 위에서 아래 순서로 옮겨 적어 주세요.

- 인쇄된 글자를 그대로 옮기고, 고치거나 요약하거나 번역하지 마세요.
- 한 문장씩 나눠 주세요. 줄이 바뀌어 끊긴 문장은 한 문장으로 이어 주세요.
- 머리글(책 제목·장 제목), 쪽 번호, 각주 번호는 문장에 넣지 마세요.
- 사진 가장자리에서 잘려 일부만 보이는 문장은 빼 주세요.
- 페이지에 인쇄된 쪽 번호가 보이면 page에, 보이지 않으면 page에 0을 넣어 주세요.
- 책 페이지가 아니거나 읽을 수 있는 글자가 없으면 sentences를 빈 목록으로 주세요.`;

// 답의 모양을 정해 둔다(structured outputs): 문장 목록 + 쪽 번호(없으면 0)
const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    sentences: { type: "array", items: { type: "string" } },
    page: { type: "integer" },
  },
  required: ["sentences", "page"],
  additionalProperties: false,
};

let client: Anthropic | null = null;

export async function extractSentences(image: Buffer): Promise<ExtractResult> {
  // 키는 .env / Vercel 환경변수의 ANTHROPIC_API_KEY에서 자동으로 읽는다
  client ??= new Anthropic();

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 8000,
      // 글자 옮기기는 깊이 생각할 일이 아니라 빠르고 저렴하게
      output_config: { effort: "low", format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: "image/jpeg", data: image.toString("base64") },
            },
            { type: "text", text: PROMPT },
          ],
        },
      ],
    });

    if (response.stop_reason !== "end_turn") {
      console.error("사진 문장 추출: 답이 끝나지 않음", response.stop_reason);
      return { ok: false, reason: "failed" };
    }

    const text = response.content.find((b) => b.type === "text")?.text;
    if (!text) return { ok: false, reason: "failed" };

    const parsed = JSON.parse(text) as { sentences: unknown; page: unknown };
    const sentences = Array.isArray(parsed.sentences)
      ? parsed.sentences
          .filter((s): s is string => typeof s === "string")
          .map((s) => s.trim())
          .filter((s) => s !== "")
      : [];
    const page =
      typeof parsed.page === "number" && Number.isInteger(parsed.page) && parsed.page >= 1 && parsed.page <= 100000
        ? parsed.page
        : null;

    if (sentences.length === 0) return { ok: false, reason: "no_text" };
    return { ok: true, sentences, page };
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      console.error("사진 문장 추출: Claude API 오류", error.status, error.message);
    } else {
      console.error("사진 문장 추출 실패", error);
    }
    return { ok: false, reason: "failed" };
  }
}
