import { Suspense } from "react";
import { SearchIcon, SearchXIcon } from "lucide-react";

import { Card } from "@/components/card";
import { EmptyState, LoadingState, Skeleton } from "@/components/screen-states";
import { searchBooks, type BookSearchResult } from "@/lib/kakao-books";
import { createClient } from "@/lib/supabase/server";

import { BookResultItem } from "./book-result-item";
import { readQuery, type SearchParams } from "./query";
import { SearchError } from "./search-error";

// 주소에서 검색어를 읽고, 검색어가 바뀔 때마다 회색 자리표시부터 다시 보여 준다
export async function SearchResultsArea({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const q = readQuery(await searchParams);

  if (!q) {
    return (
      <EmptyState
        icon={SearchIcon}
        title="어떤 책을 읽고 있나요?"
        description="위 검색창에 제목이나 저자 이름을 입력해 보세요."
      />
    );
  }

  return (
    <Suspense key={q} fallback={<SearchResultsSkeleton />}>
      <SearchResults q={q} />
    </Suspense>
  );
}

async function SearchResults({ q }: { q: string }) {
  let books: BookSearchResult[];
  try {
    books = await searchBooks(q);
  } catch (e) {
    console.error("책 검색 실패", e);
    return <SearchError />;
  }

  if (books.length === 0) {
    return (
      <EmptyState
        icon={SearchXIcon}
        title={`'${q}' 검색 결과가 없어요`}
        description="띄어쓰기를 바꾸거나 다른 검색어로 찾아보세요."
      />
    );
  }

  // 이미 서재에 담은 책 표시: ISBN이 같거나, ISBN이 없으면 제목+출판사가 같은 책
  const supabase = await createClient();
  const { data: mine, error } = await supabase.from("user_books").select("isbn, title, publisher");
  if (error) {
    console.error("서재 불러오기 실패", error);
    return <SearchError />;
  }
  const myIsbns = new Set(mine.map((b) => b.isbn).filter(Boolean));
  const myNoIsbn = new Set(mine.filter((b) => !b.isbn).map((b) => `${b.title}\n${b.publisher ?? ""}`));
  const inLibrary = (b: BookSearchResult) =>
    b.isbn ? myIsbns.has(b.isbn) : myNoIsbn.has(`${b.title}\n${b.publisher ?? ""}`);

  return (
    <Card className="p-0">
      <ul aria-label={`'${q}' 검색 결과`} className="divide-y divide-border">
        {books.map((book, i) => (
          <BookResultItem key={book.isbn ?? `i${i}`} book={book} inLibrary={inLibrary(book)} />
        ))}
      </ul>
    </Card>
  );
}

// 검색하는 동안: 결과 줄 모양의 회색 자리표시
export function SearchResultsSkeleton() {
  return (
    <Card className="p-0">
      <LoadingState className="divide-y divide-border">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="h-18.5 w-13 rounded-none" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </LoadingState>
    </Card>
  );
}
