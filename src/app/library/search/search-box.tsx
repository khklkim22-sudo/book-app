"use client";

import { use, type ReactNode } from "react";
import Form from "next/form";
import Link from "next/link";
import { ScanBarcodeIcon, SearchIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TOUR_SEARCH_PLACEHOLDER } from "@/components/tour/tour-steps";
import { useTourStep } from "@/components/tour/tour-store";

import { readQuery, type SearchParams } from "./query";

// UI.md 5장 검색창: 돋보기 아이콘 + "제목, 저자로 책 추가".
// Enter를 누르면 주소가 /library/search?q=검색어 로 바뀌고 결과가 새로 나온다
export function SearchBox({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const q = searchParams ? readQuery(use(searchParams)) : "";
  // 따라 하기 2단계(PRD F20)에서는 흐린 예시 글자 "예: 데미안"
  const tourStep = useTourStep();
  return (
    <BookSearchRow>
      <Form action="/library/search" role="search" className="flex-1">
        <SearchInput
          key={q}
          defaultValue={q}
          autoFocus={!q}
          data-tour="search-input"
          {...(tourStep === 2 && { placeholder: TOUR_SEARCH_PLACEHOLDER })}
        />
      </Form>
    </BookSearchRow>
  );
}

// 책 검색창 줄: 검색창 + 오른쪽 바코드 스캔 버튼(44×44) (PRD F8, UI.md 5장)
// 서재와 책 검색 화면에서 함께 쓴다
export function BookSearchRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2">
      {children}
      <ScanButton />
    </div>
  );
}

// 바코드 스캔 화면으로. 아이콘만 있는 버튼이라 aria-label 필수
function ScanButton() {
  return (
    <Link
      href="/library/scan"
      aria-label="바코드로 책 찾기"
      className={buttonVariants({ variant: "secondary", size: "icon" })}
    >
      <ScanBarcodeIcon aria-hidden />
    </Link>
  );
}

// 주소를 읽는 동안 잠깐 보이는 같은 모양의 검색창
// 기록 검색에서도 쓴다(aria-label·placeholder만 바꿔서)
export function SearchInput(props: {
  defaultValue?: string;
  autoFocus?: boolean;
  "aria-label"?: string;
  placeholder?: string;
  /** 따라 하기(PRD F20)가 가리킬 곳 이름 */
  "data-tour"?: string;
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
