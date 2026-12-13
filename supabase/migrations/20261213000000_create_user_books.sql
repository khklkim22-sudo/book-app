-- user_books: 내 서재에 담은 책. PRD 5장, F2
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run (DECISIONS.md 2026-12-12)
-- 별점(rating)·한줄평(one_line_review)은 PRD Q7(별점 단위)을 정한 뒤 '완독 처리' 단계에서 추가한다

create table public.user_books (
  id uuid primary key default gen_random_uuid(),
  -- 누구의 책인지. 앱에서 넣지 않으면 로그인한 사람으로 채워진다. 계정을 지우면 함께 지워진다
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  -- 책 정보(카카오 책 검색의 공개 정보만)
  -- ISBN이 없는 책도 있어 비워 둘 수 있게 함. 빈 글자('') 대신 비움(null)으로 저장
  isbn text check (isbn <> ''),
  title text not null check (title <> ''),
  authors text[] not null default '{}',
  publisher text,
  thumbnail_url text,

  -- 전체 쪽수: 처음 '읽은 페이지 기록' 때 입력하므로 비워 둘 수 있음 (PRD Q4)
  total_pages integer check (total_pages > 0),
  -- 처음 상태는 '읽는 중' (PRD Q5)
  status text not null default 'reading'
    check (status in ('want', 'reading', 'done', 'stopped')),
  -- 읽은 페이지: 0 이상, 전체 쪽수를 알면 그보다 크지 않게
  current_page integer not null default 0
    check (current_page >= 0 and (total_pages is null or current_page <= total_pages)),

  -- 시작한 날: 담은 날(한국 시간 새벽 4시 기준). 새벽 4시 전이면 전날 (PRD Q5)
  started_at date default ((now() at time zone 'Asia/Seoul') - interval '4 hours')::date,
  finished_at date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- 같은 사람은 같은 ISBN을 한 번만 담을 수 있다 (PRD Q6). ISBN이 비어 있는 책은 검사하지 않음
  unique (user_id, isbn)
);

-- 서재 화면에서 '내 책을 상태별로' 빨리 찾기 위한 색인
create index user_books_user_id_status_idx on public.user_books (user_id, status);

-- RLS: 내 책만 읽기·추가·수정·삭제
alter table public.user_books enable row level security;

create policy "본인 책 읽기" on public.user_books
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인 책 추가" on public.user_books
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "본인 책 수정" on public.user_books
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "본인 책 삭제" on public.user_books
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 행을 고칠 때마다 updated_at을 지금 시각으로 바꾼다 (다른 테이블에서도 다시 쓸 함수)
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger user_books_set_updated_at
  before update on public.user_books
  for each row execute function public.set_updated_at();
