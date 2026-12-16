"use client";

import { useState } from "react";

import { NoteCard, type NoteCardData } from "@/components/note-card";
import { SortToggle } from "@/components/sort-toggle";

export type BookNote = NoteCardData & { createdAt: string };

type SortOrder = "page" | "latest";

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "page", label: "페이지순" },
  { value: "latest", label: "최신순" },
];

// 최신순: 최근에 남긴 기록부터
function byLatest(a: BookNote, b: BookNote) {
  return b.createdAt.localeCompare(a.createdAt);
}

// 페이지순: 쪽 번호가 작은 것부터, 같은 쪽이면 먼저 쓴 기록부터.
// 페이지를 비워 둔 기록은 맨 아래에 최신순으로 (2026-12-13 결정)
function byPage(a: BookNote, b: BookNote) {
  if (a.page === null && b.page === null) return byLatest(a, b);
  if (a.page === null) return 1;
  if (b.page === null) return -1;
  return a.page - b.page || a.createdAt.localeCompare(b.createdAt);
}

// 책 상세의 "내 기록 N" + 정렬 선택 + 기록 카드 목록 (PRD F4, UI.md 5장 '정렬 선택')
// 처음엔 최신순. 기록이 2개 이상일 때만 정렬 선택을 보여 준다
export function BookNoteList({ notes }: { notes: BookNote[] }) {
  const [order, setOrder] = useState<SortOrder>("latest");
  const sorted = [...notes].sort(order === "page" ? byPage : byLatest);

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-subtitle">내 기록 {notes.length}</h2>
        {notes.length > 1 && (
          <SortToggle label="기록 정렬" options={SORT_OPTIONS} value={order} onChange={setOrder} />
        )}
      </div>
      <ul className="flex flex-col gap-4">
        {sorted.map((note) => (
          <li key={note.id}>
            <NoteCard note={note} href={`/notes/${note.id}/edit`} />
          </li>
        ))}
      </ul>
    </>
  );
}
