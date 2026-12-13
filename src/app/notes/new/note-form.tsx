"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookPlusIcon, CheckIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { BookCover } from "@/components/book-cover";
import { BottomSheet } from "@/components/bottom-sheet";
import { Card } from "@/components/card";
import { FixedBottomButton } from "@/components/fixed-bottom-button";
import { EmptyState } from "@/components/screen-states";
import { TextAreaField } from "@/components/text-area-field";
import { TextField } from "@/components/text-field";
import { ModalTopBar } from "@/components/top-bar";
import { Button, buttonVariants } from "@/components/ui/button";

import { STATUSES } from "@/app/library/book-info";

import { createNote } from "./actions";
import { checkNote, type NoteErrors } from "./check-note";
import type { NoteBook } from "./note-books";
import { useCancel } from "./use-cancel";

// 기록 추가 화면(/notes/new) 직접 입력: 상단바(취소/기록 추가/저장), 책 고르기 줄,
// 밑줄 문장·페이지·내 생각, 하단 고정 [기록 저장] (PRD F3, UI.md 6장)
// 사진으로 / 직접 입력 전환은 사진 문장 추출 단계에서 붙인다
export function NoteForm({ books, initialBookId }: { books: NoteBook[]; initialBookId: string | null }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [bookId, setBookId] = useState(
    books.find((b) => b.id === initialBookId)?.id ?? books[0]?.id ?? null
  );
  const [quote, setQuote] = useState("");
  const [thought, setThought] = useState("");
  const [page, setPage] = useState("");
  const [errors, setErrors] = useState<NoteErrors>({});
  const [saving, setSaving] = useState(false);
  const cancel = useCancel(initialBookId ? `/books/${initialBookId}` : "/");

  const book = books.find((b) => b.id === bookId) ?? null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (saving || !book) return;
    const check = checkNote(quote, thought, page);
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    const result = await createNote(book.id, quote, thought, page);

    if ("error" in result) {
      setSaving(false);
      if (result.fieldErrors) setErrors(result.fieldErrors);
      else toast.error(result.error);
      return;
    }
    toast.success("기록을 저장했어요");
    // replace: 책 상세에서 뒤로가기를 눌러도 다 쓴 입력 화면으로 돌아오지 않게
    // 저장 중 표시(saving)는 그대로 둬서 화면이 바뀌기 전에 두 번 저장되지 않게 한다
    router.replace(`/books/${book.id}`);
  }

  const topBar = (
    <ModalTopBar
      title="기록 추가"
      onCancel={cancel}
      onSave={() => formRef.current?.requestSubmit()}
      saveDisabled={!book}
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
        <BookPickerRow books={books} book={book} onPick={setBookId} disabled={saving} />

        <TextAreaField
          label="밑줄 문장"
          placeholder="마음에 남은 문장을 옮겨 적어 주세요"
          value={quote}
          onChange={(e) => {
            setQuote(e.target.value);
            if (errors.content) setErrors({ ...errors, content: undefined });
          }}
          error={errors.content}
        />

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
        />
      </form>

      <FixedBottomButton type="submit" form="note-form" loading={saving}>
        기록 저장
      </FixedBottomButton>
    </>
  );
}

// 책 고르기 줄: 표지·제목·저자 + "변경" → 바텀 시트에서 서재의 책 고르기('읽는 중'이 맨 위)
function BookPickerRow({
  books,
  book,
  onPick,
  disabled,
}: {
  books: NoteBook[];
  book: NoteBook;
  onPick: (id: string) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="flex items-center gap-3">
      <BookCover src={book.thumbnailUrl} title={book.title} width={52} height={74} className="h-18.5 w-13" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="line-clamp-2 text-body font-bold">{book.title}</p>
        {book.authors.length > 0 && <p className="line-clamp-1 text-sub text-text-sub">{book.authors.join(", ")}</p>}
      </div>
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
    </Card>
  );
}
