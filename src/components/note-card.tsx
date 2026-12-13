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
function NoteCard({ note }: { note: NoteCardData }) {
  const meta = [
    note.quote ? null : "메모",
    note.page ? `p.${note.page}` : null,
    formatMonthDay(note.recordDate),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Card className="flex flex-col gap-3">
      {note.quote && (
        <p className="rounded-lg bg-accent-bg p-3 text-body break-words whitespace-pre-line text-accent-text">
          {note.quote}
        </p>
      )}
      {note.thought && (
        <p className="text-body break-words whitespace-pre-line text-text-memo">{note.thought}</p>
      )}
      <p className="text-sub text-text-sub">{meta}</p>
    </Card>
  )
}

export { NoteCard }
