"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookPlusIcon, CheckIcon, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { BookCover } from "@/components/book-cover";
import { BottomSheet } from "@/components/bottom-sheet";
import { EmotionChipPicker } from "@/components/emotion-chip-picker";
import { Card } from "@/components/card";
import { FixedBottomButton } from "@/components/fixed-bottom-button";
import { EmptyState } from "@/components/screen-states";
import { SegmentedControl } from "@/components/segmented-control";
import { TextAreaField } from "@/components/text-area-field";
import { TextField } from "@/components/text-field";
import { ModalTopBar } from "@/components/top-bar";
import { Button, buttonVariants } from "@/components/ui/button";

import { STATUSES } from "@/app/library/book-info";

import { createNote, updateNote } from "./actions";
import { checkNote, type NoteErrors } from "./check-note";
import { DeleteNoteButton } from "./delete-note-button";
import type { NoteBook } from "./note-books";
import { PhotoSection, usePhotoExtract } from "./photo-section";
import { useCancel } from "./use-cancel";
import { callAction } from "@/lib/call-action";
import { normalizeEmotions, type Emotion } from "@/lib/emotions";
import { TOUR_END, TOUR_QUOTE_PLACEHOLDER } from "@/components/tour/tour-steps";
import { advanceTour, useTourStep } from "@/components/tour/tour-store";

type Mode = "photo" | "manual";

const MODES: { value: Mode; label: string }[] = [
  { value: "photo", label: "사진으로" },
  { value: "manual", label: "직접 입력" },
];

// 기록 추가 화면(/notes/new): 상단바(취소/기록 추가/저장), 책 고르기 줄, 입력 방식(사진으로 / 직접 입력),
// 밑줄 문장(직접 입력) 또는 사진에서 고른 문장(사진으로), 페이지·내 생각·감정 칩(F6), 하단 고정 [기록 저장] (PRD F3, UI.md 6장)
//
// edit를 주면 기록 수정 화면(/notes/[id]/edit, PRD Q12): 제목 "기록 수정", 원래 내용이 채워진 채로,
// 책은 바꿀 수 없고(변경 버튼 없음) 입력 방식 전환도 없이 직접 입력만. 저장하면 returnHref로 돌아간다.
// 맨 아래 "기록 삭제" → 확인창 → returnHref로
export type NoteEdit = {
  noteId: string;
  quote: string | null;
  thought: string | null;
  page: number | null;
  emotions: Emotion[];
  /** 저장·취소 후 돌아갈 화면 (책 상세 또는 서재 '기록') */
  returnHref: string;
  /** [문장 카드 만들기]로 갈 문장 카드 화면 주소 (PRD F16) */
  cardHref: string;
};

export function NoteForm({
  books,
  initialBookId,
  edit,
}: {
  books: NoteBook[];
  initialBookId: string | null;
  edit?: NoteEdit;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [bookId, setBookId] = useState(
    books.find((b) => b.id === initialBookId)?.id ?? books[0]?.id ?? null
  );
  const [mode, setMode] = useState<Mode>("manual");
  const [quote, setQuote] = useState(edit?.quote ?? "");
  // 밑줄 문장 칸의 글이 사진에서 고른 문장에서 왔는지 (저장할 때 source를 photo로)
  const [quoteFromPhoto, setQuoteFromPhoto] = useState(false);
  const [thought, setThought] = useState(edit?.thought ?? "");
  const [page, setPage] = useState(edit?.page ? String(edit.page) : "");
  const [emotions, setEmotions] = useState<Emotion[]>(normalizeEmotions(edit?.emotions));
  const [errors, setErrors] = useState<NoteErrors>({});
  const [saving, setSaving] = useState(false);
  // 따라 하기(PRD F20) 5단계면 밑줄 문장 칸에 흐린 예시 글자
  const tourStep = useTourStep();
  const cancel = useCancel(edit ? edit.returnHref : initialBookId ? `/books/${initialBookId}` : "/");
  // 사진에서 쪽 번호를 읽으면 페이지 칸에 미리 채운다(고칠 수 있음, PRD Q9)
  const photo = usePhotoExtract((p) => {
    setPage(String(p));
    setErrors((prev) => ({ ...prev, page: undefined }));
  });

  // 입력 방식 바꾸기. 사진에서 고른 문장이 있으면 직접 입력의 밑줄 문장 칸으로 옮겨 고칠 수 있게 한다
  function changeMode(next: Mode) {
    if (next === mode) return;
    if (next === "manual" && photo.quote && !quote.trim()) {
      setQuote(photo.quote);
      setQuoteFromPhoto(true);
    }
    setErrors({});
    setMode(next);
  }

  // 지금 입력 방식에서 저장할 밑줄 문장과 입력 방식
  const quoteToSave = mode === "photo" ? photo.quote : quote;
  const source = (mode === "photo" && photo.quote) || (mode === "manual" && quoteFromPhoto && quote.trim()) ? "photo" : "manual";

  const book = books.find((b) => b.id === bookId) ?? null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (saving || photo.busy || !book) return;
    const check = checkNote(quoteToSave, thought, page);
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    const result = await callAction(
      edit
        ? updateNote(edit.noteId, quoteToSave, thought, page, emotions)
        : createNote(book.id, quoteToSave, thought, page, source, emotions)
    );

    if ("error" in result) {
      setSaving(false);
      if (result.fieldErrors) setErrors(result.fieldErrors);
      else toast.error(result.error);
      return;
    }
    toast.success(edit ? "기록을 수정했어요" : "기록을 저장했어요");
    // 따라 하기 6단계(PRD F20): 저장되면 끝 말풍선으로(옮겨 간 책 상세 화면에서 보인다)
    if (!edit) advanceTour(6, TOUR_END);
    // replace: 돌아간 화면에서 뒤로가기를 눌러도 다 쓴 입력 화면으로 돌아오지 않게
    // 저장 중 표시(saving)는 그대로 둬서 화면이 바뀌기 전에 두 번 저장되지 않게 한다
    router.replace(edit ? edit.returnHref : `/books/${book.id}`);
  }

  const topBar = (
    <ModalTopBar
      title={edit ? "기록 수정" : "기록 추가"}
      onCancel={cancel}
      onSave={() => formRef.current?.requestSubmit()}
      saveDisabled={!book || photo.busy}
      saving={saving}
    />
  );

  // 서재에 책이 없으면 기록할 수 없다(기록은 항상 책 하나에 붙음, PRD Q10)
  if (!book) {
    return (
      <>
        {topBar}
        <EmptyState
          icon={BookPlusIcon}
          title="서재에 책이 없어요"
          description="기록은 서재의 책에 남겨요. 먼저 책을 담아 주세요."
          action={
            <Link href="/library/search" className={buttonVariants({ variant: "primary" })}>
              책 검색
            </Link>
          }
        />
      </>
    );
  }

  return (
    <>
      {topBar}

      <form id="note-form" ref={formRef} onSubmit={save} noValidate className="flex flex-col gap-6">
        <BookPickerRow books={books} book={book} onPick={setBookId} disabled={saving} locked={!!edit} />

        {!edit && (
          <SegmentedControl label="입력 방식" options={MODES} value={mode} onChange={changeMode} disabled={saving} />
        )}

        {mode === "photo" ? (
          <PhotoSection
            photo={photo}
            onManual={() => changeMode("manual")}
            onSelect={() => errors.content && setErrors({ ...errors, content: undefined })}
            error={errors.content}
            disabled={saving}
          />
        ) : (
          <TextAreaField
            label="밑줄 문장"
            placeholder={!edit && tourStep === 5 ? TOUR_QUOTE_PLACEHOLDER : "마음에 남은 문장을 옮겨 적어 주세요"}
            data-tour="quote-input"
            value={quote}
            onChange={(e) => {
              setQuote(e.target.value);
              if (!e.target.value.trim()) setQuoteFromPhoto(false);
              if (errors.content) setErrors({ ...errors, content: undefined });
            }}
            error={errors.content}
          />
        )}

        <TextField
          label="페이지"
          inputMode="numeric"
          placeholder="예: 142"
          value={page}
          onChange={(e) => {
            setPage(e.target.value);
            if (errors.page) setErrors({ ...errors, page: undefined });
          }}
          error={errors.page}
          className="w-24"
        />

        <TextAreaField
          label="내 생각"
          placeholder="이 문장을 읽고 든 생각을 적어 주세요"
          value={thought}
          onChange={(e) => {
            setThought(e.target.value);
            if (errors.content) setErrors({ ...errors, content: undefined });
          }}
          // 둘 다 비었을 때 안내 문구는 밑줄 문장 아래에 한 번만 보이고, 테두리는 두 칸 모두 빨갛게
          aria-invalid={errors.content ? true : undefined}
          // 감정 고르기(F6)는 내 생각 박스 안 아래쪽 줄에: 생각을 적고 바로 아래에서 고른다
          footer={<EmotionChipPicker value={emotions} onChange={setEmotions} disabled={saving} />}
        />
      </form>

      {edit && edit.quote?.trim() && (
        <SentenceCardButton
          href={edit.cardHref}
          unsaved={
            quote !== (edit.quote ?? "") ||
            thought !== (edit.thought ?? "") ||
            page !== (edit.page ? String(edit.page) : "") ||
            !sameEmotions(emotions, normalizeEmotions(edit.emotions))
          }
          disabled={saving}
        />
      )}

      {edit && <DeleteNoteButton noteId={edit.noteId} returnHref={edit.returnHref} disabled={saving} />}

      <FixedBottomButton type="submit" form="note-form" loading={saving} disabled={photo.busy} data-tour="save-note">
        기록 저장
      </FixedBottomButton>
    </>
  );
}

// 기록 수정의 [문장 카드 만들기](보조 버튼, 폭 가득, PRD F16). 저장된 밑줄 문장이 있을 때만 보인다
// 고치는 중(저장하지 않은 변경이 있음)이면 누를 수 없고 아래에 안내. 카드는 저장된 밑줄 문장으로 만들기 때문
function SentenceCardButton({ href, unsaved, disabled }: { href: string; unsaved: boolean; disabled: boolean }) {
  const label = (
    <>
      <ImageIcon aria-hidden />
      문장 카드 만들기
    </>
  );
  if (!unsaved && !disabled) {
    return (
      <Link href={href} className={buttonVariants({ variant: "secondary", className: "w-full" })}>
        {label}
      </Link>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="secondary" className="w-full" disabled aria-describedby="card-unsaved-hint">
        {label}
      </Button>
      {unsaved && (
        <p id="card-unsaved-hint" className="text-sub text-text-sub">
          저장한 뒤 카드를 만들 수 있어요
        </p>
      )}
    </div>
  );
}

function sameEmotions(a: Emotion[], b: Emotion[]): boolean {
  return a.length === b.length && a.every((e) => b.includes(e));
}

// 책 고르기 줄: 표지·제목·저자 + "변경" → 바텀 시트에서 서재의 책 고르기('읽는 중'이 맨 위)
// locked(기록 수정)면 "변경" 없이 어느 책의 기록인지만 보여 준다
function BookPickerRow({
  books,
  book,
  onPick,
  disabled,
  locked = false,
}: {
  books: NoteBook[];
  book: NoteBook;
  onPick: (id: string) => void;
  disabled: boolean;
  locked?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="flex items-center gap-3">
      <BookCover src={book.thumbnailUrl} title={book.title} width={52} height={74} className="h-18.5 w-13" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="line-clamp-2 text-body font-bold">{book.title}</p>
        {book.authors.length > 0 && <p className="line-clamp-1 text-sub text-text-sub">{book.authors.join(", ")}</p>}
      </div>
      {!locked && (
        <BottomSheet
          open={open}
          onOpenChange={setOpen}
          title="기록할 책"
          trigger={
            <Button type="button" variant="text" size="text" className="-mr-2 text-primary" disabled={disabled}>
              변경
            </Button>
          }
        >
          <ul className="-mx-5 flex max-h-[60dvh] flex-col overflow-y-auto">
            {books.map((b) => {
              const selected = b.id === book.id;
              const status = STATUSES.find((s) => s.value === b.status)?.label;
              return (
                <li key={b.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onPick(b.id);
                      setOpen(false);
                    }}
                    aria-current={selected ? true : undefined}
                    className="flex w-full items-center gap-3 px-5 py-2 text-left active:bg-track"
                  >
                    <BookCover src={b.thumbnailUrl} title={b.title} width={52} height={74} className="h-18.5 w-13" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className={cn("line-clamp-2 text-body", selected && "font-bold text-primary")}>{b.title}</p>
                      <p className="line-clamp-1 text-sub text-text-sub">
                        {[status, b.authors.join(", ")].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    {selected && <CheckIcon className="size-5 shrink-0 text-primary" aria-label="선택됨" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </BottomSheet>
      )}
    </Card>
  );
}
