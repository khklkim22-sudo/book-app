import Link from "next/link"

import { Card } from "@/components/card"

import { formatMonthDay } from "@/app/library/book-info"

export type NoteCardData = {
  id: string
  quote: string | null
  thought: string | null
  page: number | null
  /** 기록 날짜 "2026-12-09" (새벽 4시 기준) */
  recordDate: string
}

// UI.md 5장 기록 카드: 밑줄 문장은 accent-bg 박스, 내 생각은 text-memo 글자,
// 아래 줄 "p.142 · 12월 9일"(sub). 내 생각만 있으면 "메모 · p.61 · 12월 2일". 페이지가 없으면 p. 부분을 뺀다
// book을 주면(여러 책이 섞인 목록) 맨 위에 책 제목 한 줄. 누르면 그 책 상세(book.href)
// href를 주면 책 제목 아래 내용 부분을 눌러 그 주소(기록 수정 화면)로 간다
function NoteCard({
  note,
  book,
  href,
}: {
  note: NoteCardData
  book?: { title: string; href: string }
  href?: string
}) {
  const meta = [
    note.quote ? null : "메모",
    note.page ? `p.${note.page}` : null,
    formatMonthDay(note.recordDate),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Card className="flex flex-col gap-3">
      {book && (
        <Link
          href={book.href}
          className="-mx-2 -my-3 flex h-11 min-w-0 items-center rounded-lg px-2 text-sub text-text-sub active:bg-track"
        >
          <span className="truncate">{book.title}</span>
        </Link>
      )}
      <NoteBody href={href}>
        {note.quote && (
          <p className="rounded-lg bg-accent-bg p-3 text-body break-words whitespace-pre-line text-accent-text">
            {note.quote}
          </p>
        )}
        {note.thought && (
          <p className="text-body break-words whitespace-pre-line text-text-memo">{note.thought}</p>
        )}
        <p className="text-sub text-text-sub">{meta}</p>
      </NoteBody>
    </Card>
  )
}

// 내용 부분: href가 있으면 누를 수 있는 링크, 없으면 그냥 묶음
function NoteBody({ href, children }: { href?: string; children: React.ReactNode }) {
  if (!href) return <div className="flex flex-col gap-3">{children}</div>
  return (
    <Link href={href} className="-m-2 flex flex-col gap-3 rounded-lg p-2 active:bg-track">
      {children}
    </Link>
  )
}

export { NoteCard }
