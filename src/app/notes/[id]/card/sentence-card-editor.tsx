"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { DownloadIcon, Share2Icon } from "lucide-react";
import { cn } from "cn";
import { toast } from "sonner";

import { FixedBottomBar } from "@/components/fixed-bottom-button";
import { ErrorState, Skeleton } from "@/components/screen-states";
import { TextAreaField } from "@/components/text-area-field";
import { BackTopBar } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { CARD_TEXT_MAX, cardTextLength, cardTextOverflows } from "@/lib/sentence-card";

import { useCancel } from "@/app/notes/new/use-cancel";

// 문장을 고친 뒤 미리보기를 새로 만들 때까지 기다리는 시간 (PRD F16: 약 0.5초)
const PREVIEW_DELAY_MS = 500;

// 문장 카드 화면 본문(PRD F16, UI.md 6장 '문장 카드'): 상단바 "‹ 뒤로" + "문장 카드", 카드 미리보기, "카드에 넣을 문장" 입력창,
// 아래 고정 [공유하기] + [이미지 저장]. 카드용 문장은 이 화면에서만 바뀌고 기록에는 저장되지 않는다(Q27)
export function SentenceCardEditor({
  noteId,
  initialText,
  editHref,
}: {
  noteId: string;
  /** 처음 채울 카드 문장: 밑줄 문장(300자를 넘으면 앞 300자 + "…") */
  initialText: string;
  /** 들어온 화면이 없을 때(주소로 바로 열었을 때) "‹ 뒤로"로 갈 기록 수정 주소 */
  editHref: string;
}) {
  const back = useCancel(editHref);
  const [text, setText] = useState(initialText);
  // 미리보기를 만들 문장: 고치기를 멈추고 0.5초 뒤에 따라온다
  const [previewText, setPreviewText] = useState(initialText);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setPreviewText(text), PREVIEW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const empty = text.trim() === "";
  const preview = useCardPreview(noteId, previewText.trim() === "" ? null : previewText, attempt);
  const length = cardTextLength(text);
  const canShare = useCanShareFiles();
  const [busy, setBusy] = useState<"share" | "save" | null>(null);

  // 누른 때의 문장으로 만든 카드 그림: 미리보기가 이미 그 문장이면 그대로, 아니면 서버에서 새로 받는다
  async function cardBlob(): Promise<Blob> {
    if (preview.blob && preview.blobText === text) return preview.blob;
    const res = await fetch(cardImageUrl(noteId, text), { cache: "no-store" });
    if (!res.ok) throw new Error(`카드 받기 실패 ${res.status}`);
    return res.blob();
  }

  // [공유하기]: 휴대폰 공유창으로 PNG 파일을 보낸다. 공유창을 닫으면(AbortError) 아무 안내 없음
  async function share() {
    setBusy("share");
    try {
      const blob = await cardBlob();
      const file = new File([blob], CARD_FILE_NAME, { type: "image/png" });
      await navigator.share({ files: [file] });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      console.error("문장 카드 공유 실패", e instanceof Error ? e.message : e);
      toast.error(ACTION_ERROR);
    } finally {
      setBusy(null);
    }
  }

  // [이미지 저장]: PNG를 "문장카드.png"로 내려받는다 + 토스트
  async function save() {
    setBusy("save");
    try {
      const blob = await cardBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = CARD_FILE_NAME;
      document.body.appendChild(a);
      a.click();
      a.remove();
      // 내려받기가 시작될 시간을 준 뒤 임시 주소를 버린다
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      toast.success("이미지를 저장했어요");
    } catch (e) {
      console.error("문장 카드 저장 실패", e instanceof Error ? e.message : e);
      toast.error(ACTION_ERROR);
    } finally {
      setBusy(null);
    }
  }

  // 입력창 아래 안내는 한 줄만: 비었음 > 300자 넘음(긴 밑줄 문장을 채웠을 때) > 줄이 많아 잘림
  const hint = empty
    ? "카드에 넣을 문장을 써 주세요"
    : length > CARD_TEXT_MAX
      ? "카드에는 300자까지 들어가요. 넣고 싶은 부분만 남겨 보세요"
      : cardTextOverflows(text)
        ? "줄이 많아 카드에 다 들어가지 않아요. 줄바꿈을 줄여 보세요"
        : undefined;

  return (
    <>
      <BackTopBar backLabel="뒤로" title="문장 카드" onBack={back} />

      <div className="flex flex-col gap-4">
        <CardPreview preview={preview} onRetry={() => setAttempt((n) => n + 1)} />

        <TextAreaField
          label="카드에 넣을 문장"
          value={text}
          onChange={(e) => {
            const next = e.target.value;
            // 300자를 넘게는 입력되지 않는다. 처음부터 300자를 넘게 채워진 문장(끝의 "…")은 줄이기만 할 수 있다
            const nextLength = cardTextLength(next);
            if (nextLength > CARD_TEXT_MAX && nextLength > length) return;
            setText(next);
          }}
          hint={hint}
          count={`${length} / ${CARD_TEXT_MAX}`}
        />
      </div>

      {/* 파일 공유가 안 되는 휴대폰은 [공유하기]를 숨기고 [이미지 저장]을 주 버튼으로 폭 가득 */}
      <FixedBottomBar>
        {canShare && (
          <Button size="lg" loading={busy === "share"} disabled={empty || busy !== null} onClick={share}>
            {busy !== "share" && <Share2Icon aria-hidden />}
            공유하기
          </Button>
        )}
        <Button
          size="lg"
          variant={canShare ? "secondary" : "primary"}
          loading={busy === "save"}
          disabled={empty || busy !== null}
          onClick={save}
        >
          {busy !== "save" && <DownloadIcon aria-hidden />}
          이미지 저장
        </Button>
      </FixedBottomBar>
    </>
  );
}

const CARD_FILE_NAME = "문장카드.png";
const ACTION_ERROR = "카드를 만들지 못했어요. 다시 시도해 주세요";

function cardImageUrl(noteId: string, text: string): string {
  return `/notes/${noteId}/card/image?text=${encodeURIComponent(text)}`;
}

// 이 휴대폰(브라우저)이 공유창으로 파일(PNG)을 보낼 수 있는지. 서버에서 그릴 때는 모르므로 false
function useCanShareFiles(): boolean {
  return useSyncExternalStore(subscribeNothing, canShareFiles, () => false);
}

function subscribeNothing() {
  return () => {};
}

function canShareFiles(): boolean {
  if (typeof navigator === "undefined" || typeof navigator.canShare !== "function") return false;
  try {
    return navigator.canShare({ files: [new File([""], CARD_FILE_NAME, { type: "image/png" })] });
  } catch {
    return false;
  }
}

type CardPreviewState = {
  /** 마지막으로 다 받은 카드 그림(브라우저 안 임시 주소). 아직 없으면 null */
  url: string | null;
  /** 그 그림 파일. 공유·저장에서 쓴다 */
  blob: Blob | null;
  /** 그 그림을 만든 문장 */
  blobText: string | null;
  /** 지금 문장으로 새 그림을 받는 중 */
  loading: boolean;
  /** 지금 문장으로 그림을 받지 못한 이유. 없으면 null */
  error: string | null;
};

type Fetched = { key: string; error: string | null };

// 카드 그림 받기: 문장이 바뀌면 서버(/notes/[id]/card/image)에 새로 받고, 받는 동안은 이전 그림을 그대로 둔다
// text가 null(비었음)이면 받지 않고 이전 그림을 그대로. attempt가 바뀌면 같은 문장으로 다시 받는다
function useCardPreview(noteId: string, text: string | null, attempt: number): CardPreviewState {
  const [shown, setShown] = useState<{ url: string; blob: Blob; text: string } | null>(null);
  const [fetched, setFetched] = useState<Fetched | null>(null);
  const key = text === null ? null : `${attempt}\n${text}`;

  useEffect(() => {
    if (text === null || key === null) return;
    const controller = new AbortController();
    const url = cardImageUrl(noteId, text);

    (async () => {
      try {
        const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
        if (!res.ok) {
          const detail = await res.text().catch(() => "");
          setFetched({ key, error: previewErrorMessage(res.status, detail) });
          return;
        }
        const blob = await res.blob();
        setShown({ url: URL.createObjectURL(blob), blob, text });
        setFetched({ key, error: null });
      } catch (e) {
        if (controller.signal.aborted) return;
        console.error("문장 카드 미리보기 받기 실패", e instanceof Error ? e.message : e);
        setFetched({ key, error: "인터넷 연결을 확인하고 다시 시도해 주세요." });
      }
    })();

    return () => controller.abort();
  }, [noteId, text, key]);

  // 새 그림으로 바뀌면 이전 임시 주소는 버린다(메모리 정리)
  useEffect(() => {
    if (!shown) return;
    return () => URL.revokeObjectURL(shown.url);
  }, [shown]);

  const done = key !== null && fetched?.key === key;
  return {
    url: shown?.url ?? null,
    blob: shown?.blob ?? null,
    blobText: shown?.text ?? null,
    loading: key !== null && !done,
    error: done ? fetched.error : null,
  };
}

// 서버가 보낸 상태 번호를 쉬운 이유로. 개발 서버에서는 서버가 알려 준 자세한 이유도 함께
function previewErrorMessage(status: number, detail: string): string {
  const reason =
    status === 401
      ? "로그인이 풀렸어요. 다시 로그인해 주세요."
      : status === 404
        ? "기록을 찾을 수 없어요. 지운 기록인지 확인해 주세요."
        : status === 502
          ? "글꼴을 받지 못했어요. 잠시 뒤 다시 시도해 주세요."
          : "잠시 뒤 다시 시도해 주세요.";
  return process.env.NODE_ENV === "development" && detail ? `${reason} (${detail.replace(/\s+/g, " ").trim()})` : reason;
}

// 카드 미리보기(폭 가득 정사각형, 모서리 12px, border 1px)
// 처음 받는 중: 회색 자리표시 / 고친 뒤 받는 중: 이전 그림을 50% 흐리게 / 실패: 카드 모양 안에 이유 + [다시 시도]
function CardPreview({ preview, onRetry }: { preview: CardPreviewState; onRetry: () => void }) {
  if (preview.error) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-lg border border-border bg-surface">
        <ErrorState title="카드를 만들지 못했어요" message={preview.error} onRetry={onRetry} />
      </div>
    );
  }
  if (!preview.url) {
    return (
      <div role="status" className="w-full">
        <span className="sr-only">카드를 만드는 중</span>
        <Skeleton className="aspect-square w-full" />
      </div>
    );
  }
  return (
    // 서버가 만든 PNG를 브라우저 안 임시 주소(blob:)로 보여 준다. next/image는 이런 주소를 다루지 않는다
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={preview.url}
      alt="문장 카드 미리보기"
      aria-busy={preview.loading || undefined}
      className={cn(
        "aspect-square w-full rounded-lg border border-border transition-opacity",
        preview.loading && "opacity-50"
      )}
    />
  );
}
