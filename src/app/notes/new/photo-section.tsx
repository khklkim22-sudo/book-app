"use client";

import { useEffect, useRef, useState } from "react";
import { CameraIcon, CheckIcon } from "lucide-react";
import { cn } from "cn";

import { Card } from "@/components/card";
import { ErrorState, LoadingState, Skeleton } from "@/components/screen-states";
import { Button } from "@/components/ui/button";

import { extractPhoto } from "./photo-actions";
import { resizePhoto } from "./resize-photo";

// 기록 추가 '사진으로': 사진 찍기·고르기 → 서버에서 문장 추출 → 인식된 문장 중 고르기 (PRD F3, UI.md 5·6장)
// 사진은 이 화면의 메모리에만 있다가 서버로 한 번 보내고, 서버도 저장하지 않는다

type PhotoState =
  | { step: "empty" }
  | { step: "loading"; previewUrl: string; blob: Blob }
  | { step: "done"; previewUrl: string; blob: Blob; sentences: string[] }
  | { step: "error"; previewUrl: string | null; blob: Blob | null; canRetry: boolean; message: string };

export type PhotoExtract = ReturnType<typeof usePhotoExtract>;

// 사진 상태·고른 문장을 기록 추가 화면(NoteForm)이 들고 있게 하는 훅
// (직접 입력으로 바꿨다가 돌아와도 사진과 고른 문장이 그대로 남도록)
export function usePhotoExtract(onPage: (page: number) => void) {
  const [state, setState] = useState<PhotoState>({ step: "empty" });
  const [selected, setSelected] = useState<number[]>([]);
  // 늦게 도착한 이전 사진의 결과는 버린다(다시 찍기를 빨리 누른 경우)
  const requestId = useRef(0);
  const previewUrl = state.step === "empty" ? null : state.previewUrl;

  // 미리보기용 주소는 다 쓰면 브라우저 메모리에서 지운다
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function send(blob: Blob, url: string) {
    const id = ++requestId.current;
    setState({ step: "loading", previewUrl: url, blob });
    setSelected([]);

    const formData = new FormData();
    formData.append("photo", blob, "page.jpg");
    let result: Awaited<ReturnType<typeof extractPhoto>>;
    try {
      result = await extractPhoto(formData);
    } catch {
      result = { ok: false, reason: "failed", message: "인터넷 연결을 확인하고 다시 시도해 주세요." };
    }
    if (id !== requestId.current) return;

    if (result.ok) {
      setState({ step: "done", previewUrl: url, blob, sentences: result.sentences });
      if (result.page) onPage(result.page);
    } else {
      setState({
        step: "error",
        previewUrl: url,
        blob,
        // 하루 횟수를 다 썼거나 로그인이 풀렸으면 다시 해도 안 되므로 [다시 시도]를 숨긴다
        canRetry: result.reason === "failed" || result.reason === "no_text",
        message: result.message,
      });
    }
  }

  async function pick(file: File) {
    let blob: Blob;
    try {
      blob = await resizePhoto(file);
    } catch {
      setState({
        step: "error",
        previewUrl: null,
        blob: null,
        canRetry: false,
        message: "사진을 열지 못했어요. 다른 사진을 골라 주세요.",
      });
      return;
    }
    await send(blob, URL.createObjectURL(blob));
  }

  function retry() {
    if (state.step === "error" && state.blob && state.previewUrl) {
      // 같은 사진·같은 미리보기 주소로 다시 보낸다
      void send(state.blob, state.previewUrl);
    }
  }

  function toggle(index: number) {
    setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]));
  }

  // 고른 문장을 사진에 나온 순서대로 줄바꿈으로 이어 한 기록의 밑줄 문장으로 (PRD Q9)
  const quote =
    state.step === "done"
      ? state.sentences.filter((_, i) => selected.includes(i)).join("\n")
      : "";

  return { state, selected, quote, pick, retry, toggle, busy: state.step === "loading" };
}

export function PhotoSection({
  photo,
  onManual,
  onSelect,
  error,
  disabled,
}: {
  photo: PhotoExtract;
  /** 문장을 고르거나 풀 때(안내 문구 지우기용) */
  onSelect: () => void;
  /** [직접 입력하기]: 같은 화면의 '직접 입력'으로 바꾼다 (PRD Q8) */
  onManual: () => void;
  /** 밑줄 문장·내 생각이 모두 비었을 때 안내 문구 */
  error?: string;
  disabled: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { state } = photo;
  const openPicker = () => inputRef.current?.click();

  return (
    <section aria-label="사진에서 문장 고르기" className="flex flex-col gap-3">
      {/* 휴대폰에서는 카메라·앨범 중 고를 수 있다 */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // 같은 사진을 다시 골라도 동작하게
          if (file) void photo.pick(file);
        }}
      />

      {state.step === "empty" && (
        <Card className="flex flex-col items-center gap-2 py-8 text-center">
          <CameraIcon className="mb-2 size-8 text-text-sub" aria-hidden />
          <p className="text-body font-bold">책 페이지를 찍어 주세요</p>
          <p className="text-body text-text-sub">사진 속 문장을 읽어서 고를 수 있게 보여 드려요. 사진은 저장하지 않아요.</p>
          <Button type="button" variant="secondary" className="mt-3" onClick={openPicker} disabled={disabled}>
            사진 찍기·고르기
          </Button>
        </Card>
      )}

      {state.step !== "empty" && state.previewUrl && (
        <div className="relative h-28 overflow-hidden rounded-lg border border-border bg-track">
          {/* 사진은 이 기기 메모리에만 있는 임시 주소라 next/image 대신 img를 쓴다 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={state.previewUrl} alt="찍은 책 페이지" className="size-full object-cover" />
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled || photo.busy}
            className="absolute right-2 bottom-2 h-11 rounded-lg border border-border bg-surface px-3 text-sub font-bold text-text active:bg-track disabled:opacity-50"
          >
            다시 찍기
          </button>
        </div>
      )}

      {state.step === "loading" && (
        <LoadingState className="flex flex-col gap-3">
          <p className="text-sub text-text-sub" aria-hidden>
            사진에서 문장을 읽고 있어요…
          </p>
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </LoadingState>
      )}

      {state.step === "error" && (
        <Card>
          <ErrorState
            title="문장을 읽지 못했어요"
            message={state.message}
            onRetry={state.canRetry && state.blob ? photo.retry : undefined}
            className="py-4"
            extraAction={
              state.blob ? (
                <Button type="button" variant="secondary" onClick={onManual}>
                  직접 입력하기
                </Button>
              ) : (
                <Button type="button" variant="secondary" onClick={openPicker}>
                  사진 다시 고르기
                </Button>
              )
            }
          />
        </Card>
      )}

      {state.step === "done" && (
        <div className="flex flex-col gap-2">
          <p className="text-sub text-text-sub">
            저장할 문장을 눌러 골라 주세요
            {photo.selected.length > 0 && ` · ${photo.selected.length}개 고름`}
          </p>
          <ul className="flex flex-col gap-2">
            {state.sentences.map((sentence, i) => (
              <li key={i}>
                <SentenceCard
                  text={sentence}
                  selected={photo.selected.includes(i)}
                  onToggle={() => {
                    photo.toggle(i);
                    onSelect();
                  }}
                  disabled={disabled}
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sub text-danger">
          {error}
        </p>
      )}
    </section>
  );
}

// UI.md 5장 선택 문장 카드: 선택됨 = accent-bg + 1.5px progress 테두리 + 채워진 원, 선택 안 됨 = 흰 배경 + 빈 원
function SentenceCard({
  text,
  selected,
  onToggle,
  disabled,
}: {
  text: string;
  selected: boolean;
  onToggle: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      onClick={onToggle}
      disabled={disabled}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg p-4 text-left transition-colors disabled:opacity-50",
        selected ? "border-[1.5px] border-progress bg-accent-bg" : "border border-border bg-surface active:bg-track"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
          selected ? "bg-progress text-surface" : "border-2 border-border bg-surface"
        )}
      >
        {selected && <CheckIcon className="size-3.5" strokeWidth={3} />}
      </span>
      <span className={cn("text-body break-words", selected ? "text-accent-text" : "text-text")}>{text}</span>
    </button>
  );
}
