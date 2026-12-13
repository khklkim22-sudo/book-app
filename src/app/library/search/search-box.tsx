"use client";

import { use } from "react";
import Form from "next/form";
import { SearchIcon } from "lucide-react";

import { Input } from "@/components/ui/input";

import { readQuery, type SearchParams } from "./query";

// UI.md 5장 검색창: 돋보기 아이콘 + "제목, 저자로 책 추가".
// Enter를 누르면 주소가 /library/search?q=검색어 로 바뀌고 결과가 새로 나온다
export function SearchBox({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const q = searchParams ? readQuery(use(searchParams)) : "";
  return (
    <Form action="/library/search" role="search">
      <SearchInput key={q} defaultValue={q} autoFocus={!q} />
    </Form>
  );
}

// 주소를 읽는 동안 잠깐 보이는 같은 모양의 검색창
// 기록 검색에서도 쓴다(aria-label·placeholder만 바꿔서)
export function SearchInput(props: {
  defaultValue?: string;
  autoFocus?: boolean;
  "aria-label"?: string;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-text-sub" aria-hidden />
      <Input
        type="search"
        name="q"
        aria-label="책 검색"
        placeholder="제목, 저자로 책 추가"
        enterKeyHint="search"
        maxLength={100}
        className="pl-10"
        {...props}
      />
    </div>
  );
}
