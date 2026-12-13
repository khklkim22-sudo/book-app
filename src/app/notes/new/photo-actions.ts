"use server";

import { extractSentences } from "@/lib/extract-sentences";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// 사진 문장 추출 하루 사용 한도: 한 사람당 하루 20회, 새벽 4시 기준 (PRD Q10, TECH_STACK Q4)
const DAILY_LIMIT = 20;
// 브라우저에서 줄여서 보내므로 보통 1MB보다 작다. 그보다 훨씬 크면 이상한 요청으로 보고 거절
const MAX_BYTES = 950 * 1024;

export type ExtractPhotoResult =
  | { ok: true; sentences: string[]; page: number | null }
  | { ok: false; reason: "limit" | "no_text" | "failed" | "login"; message: string };

// 책 페이지 사진에서 문장을 뽑는다 (PRD F3)
// 사진은 이 함수 안에서 Claude로 보내기만 하고 데이터베이스·파일 저장소 어디에도 저장하지 않는다
export async function extractPhoto(formData: FormData): Promise<ExtractPhotoResult> {
  const photo = formData.get("photo");
  if (!(photo instanceof Blob) || photo.type !== "image/jpeg" || photo.size === 0 || photo.size > MAX_BYTES) {
    return { ok: false, reason: "failed", message: "사진을 읽지 못했어요. 다른 사진으로 다시 시도해 주세요." };
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { ok: false, reason: "login", message: "로그인이 필요해요. 다시 로그인해 주세요." };

  // 오늘 횟수를 1 올린다. 이미 한도면 Claude를 부르지 않는다
  // (횟수 함수는 비밀 키로만 부를 수 있어서, 사용자가 직접 횟수를 바꿀 수 없다)
  const { data: allowed, error } = await createAdminClient().rpc("use_photo_extract", {
    p_user_id: userId,
    p_limit: DAILY_LIMIT,
  });
  if (error) {
    console.error("사진 추출 횟수 확인 실패", error.message, error.code);
    return { ok: false, reason: "failed", message: "잠시 후 다시 시도해 주세요." };
  }
  if (!allowed) {
    return {
      ok: false,
      reason: "limit",
      message: `사진 추출은 하루 ${DAILY_LIMIT}번까지 쓸 수 있어요. 오늘은 직접 입력해 주세요.`,
    };
  }

  const result = await extractSentences(Buffer.from(await photo.arrayBuffer()));
  if (result.ok) return result;
  if (result.reason === "no_text") {
    return {
      ok: false,
      reason: "no_text",
      message: "사진에서 문장을 찾지 못했어요. 글자가 잘 보이게 다시 찍어 주세요.",
    };
  }
  return { ok: false, reason: "failed", message: "문장을 읽지 못했어요. 잠시 후 다시 시도해 주세요." };
}
