"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";

import { normalizeEmotions } from "@/lib/emotions";
import { embedNoteAfterSave } from "@/lib/note-embeddings";
import { createClient } from "@/lib/supabase/server";

import { checkNote, type NoteErrors } from "./check-note";

export type CreateNoteResult = { ok: true } | { error: string; fieldErrors?: NoteErrors };
export type UpdateNoteResult = CreateNoteResult;
export type DeleteNoteResult = { ok: true } | { error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 기록을 저장한다 (PRD F3). source: 직접 입력(manual) / 사진에서 고른 문장(photo)
// - 누구의 기록인지(user_id)와 기록 날짜(새벽 4시 기준)는 데이터베이스가 기본값으로 채운다
// - 남의 책을 고르면 데이터베이스 연결 규칙(user_book_id + user_id)이 막는다
// - emotions: 감정 칩(PRD F6). 허용된 4개만, 중복 없이, 정해진 순서로 저장
// - 저장한 뒤 화면에 답을 돌려주고 나서 의미 검색용 벡터를 만든다(PRD F10. 실패해도 저장은 성공)
export async function createNote(
  bookId: string,
  quoteText: string,
  thoughtText: string,
  pageText: string,
  source: "manual" | "photo" = "manual",
  emotions: string[] = []
): Promise<CreateNoteResult> {
  if (
    (source !== "manual" && source !== "photo") ||
    !Array.isArray(emotions) ||
    typeof bookId !== "string" ||
    typeof quoteText !== "string" ||
    typeof thoughtText !== "string" ||
    typeof pageText !== "string"
  ) {
    return { error: "입력값을 읽지 못했어요. 다시 시도해 주세요." };
  }
  if (!UUID.test(bookId)) return { error: "기록할 책을 골라 주세요." };

  // 브라우저에서 검사했어도 서버에서 한 번 더 확인한다
  const check = checkNote(quoteText, thoughtText, pageText);
  if (!check.ok) return { error: "입력한 값을 확인해 주세요.", fieldErrors: check.errors };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { data, error } = await supabase
    .from("notes")
    .insert({
      user_book_id: bookId,
      quote: check.quote,
      thought: check.thought,
      page: check.page,
      source,
      emotions: normalizeEmotions(emotions),
    })
    .select("id, quote, thought, updated_at")
    .single();

  if (error) {
    // 23503: 연결된 책이 없음(지운 책이거나 내 책이 아님)
    if (error.code === "23503") return { error: "책을 찾을 수 없어요. 서재에서 다시 골라 주세요." };
    console.error("기록 저장 실패", error.message, error.code, error.details);
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  after(() => embedNoteAfterSave(supabase, data));

  revalidatePath(`/books/${bookId}`);
  revalidatePath("/library");
  return { ok: true };
}

// 기록을 고친다 (PRD F4, Q12, F6). 밑줄 문장·내 생각·페이지·감정 칩만 바뀌고,
// 책·기록 날짜(record_date)·입력 방식(source)은 처음 그대로. 남의 기록은 RLS가 막아 0개가 바뀐다
// 밑줄 문장·내 생각이 바뀌면 DB가 벡터를 비우고, 화면에 답을 돌려준 뒤 새 벡터를 만든다(PRD F10)
export async function updateNote(
  noteId: string,
  quoteText: string,
  thoughtText: string,
  pageText: string,
  emotions: string[]
): Promise<UpdateNoteResult> {
  if (
    typeof noteId !== "string" ||
    !Array.isArray(emotions) ||
    typeof quoteText !== "string" ||
    typeof thoughtText !== "string" ||
    typeof pageText !== "string"
  ) {
    return { error: "입력값을 읽지 못했어요. 다시 시도해 주세요." };
  }
  if (!UUID.test(noteId)) return { error: "기록을 찾을 수 없어요." };

  // 브라우저에서 검사했어도 서버에서 한 번 더 확인한다(추가와 같은 규칙)
  const check = checkNote(quoteText, thoughtText, pageText);
  if (!check.ok) return { error: "입력한 값을 확인해 주세요.", fieldErrors: check.errors };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { data, error } = await supabase
    .from("notes")
    .update({ quote: check.quote, thought: check.thought, page: check.page, emotions: normalizeEmotions(emotions) })
    .eq("id", noteId)
    .select("id, user_book_id, quote, thought, updated_at")
    .maybeSingle();

  if (error) {
    console.error("기록 수정 실패", error.message, error.code, error.details);
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  // 바뀐 기록이 없음: 지운 기록이거나 내 기록이 아님
  if (!data) return { error: "기록을 찾을 수 없어요. 이미 지운 기록일 수 있어요." };

  // 내용이 그대로면(페이지·칩만 고침) 벡터가 남아 있으니 다시 만들 필요 없음: 비워졌을 때만 만든다
  after(async () => {
    const { data: empty } = await supabase
      .from("notes")
      .select("id")
      .eq("id", noteId)
      .is("embedding", null)
      .maybeSingle();
    if (empty) await embedNoteAfterSave(supabase, data);
  });

  revalidatePath(`/books/${data.user_book_id}`);
  revalidatePath("/library");
  return { ok: true };
}

// 기록을 지운다 (PRD F4). 확인창을 거친 뒤에만 부른다. 남의 기록은 RLS가 막아 0개가 지워진다
export async function deleteNote(noteId: string): Promise<DeleteNoteResult> {
  if (typeof noteId !== "string" || !UUID.test(noteId)) return { error: "기록을 찾을 수 없어요." };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return { error: "로그인이 필요해요. 다시 로그인해 주세요." };

  const { data, error } = await supabase.from("notes").delete().eq("id", noteId).select("user_book_id");

  if (error) {
    console.error("기록 삭제 실패", error.message, error.code, error.details);
    return { error: "삭제하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  // 지운 기록이 없음: 이미 지운 기록이거나 내 기록이 아님
  if (data.length === 0) return { error: "기록을 찾을 수 없어요. 이미 지운 기록일 수 있어요." };

  revalidatePath(`/books/${data[0].user_book_id}`);
  revalidatePath("/library");
  return { ok: true };
}
