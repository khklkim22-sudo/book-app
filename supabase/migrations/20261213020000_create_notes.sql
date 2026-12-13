-- notes: 책에 남기는 기록(밑줄 문장·내 생각). PRD 5장, F3
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run (DECISIONS.md 2026-12-12)
-- 기록은 항상 서재의 책 하나에 붙는다. 책 없는 기록은 없음 (PRD Q10)

-- 기록이 '같은 사람의 책'만 가리키게 하려고, user_books에 (id, user_id) 짝을 찾을 수 있는 표시를 붙인다
-- (id가 이미 하나뿐이라 기존 데이터에는 영향 없음)
alter table public.user_books
  add constraint user_books_id_user_id_key unique (id, user_id);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  -- 누구의 기록인지. 앱에서 넣지 않으면 로그인한 사람으로 채워진다. 계정을 지우면 함께 지워진다
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- 어느 책의 기록인지(꼭 있어야 함)
  user_book_id uuid not null,

  -- 밑줄 문장·내 생각: 둘 다 비울 수는 있지만 둘 중 하나는 꼭 있어야 한다
  -- 빈 글자('')나 공백만 있는 글 대신 비움(null)으로 저장
  quote text check (btrim(quote) <> ''),
  thought text check (btrim(thought) <> ''),
  -- 페이지: 비워 둘 수 있음, 있으면 1 이상
  page integer check (page > 0),
  -- 입력 방식: 직접 입력(manual) / 사진(photo)
  source text not null default 'manual' check (source in ('manual', 'photo')),

  -- 기록 날짜: 한국 시간 새벽 4시 기준. 새벽 4시 전이면 전날
  record_date date not null default ((now() at time zone 'Asia/Seoul') - interval '4 hours')::date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- 둘 중 하나는 필수
  constraint notes_quote_or_thought check (quote is not null or thought is not null),
  -- 같은 사람의 책만 가리킬 수 있고, 책을 지우면 그 책의 기록도 함께 지워진다
  constraint notes_user_book_fkey foreign key (user_book_id, user_id)
    references public.user_books (id, user_id) on delete cascade
);

-- 책 상세의 기록 목록(그 책의 기록)을 빨리 찾기 위한 색인
create index notes_user_book_id_idx on public.notes (user_book_id);
-- 날짜순 목록·홈 기록표(내 기록을 날짜별로)를 빨리 찾기 위한 색인
create index notes_user_id_record_date_idx on public.notes (user_id, record_date);

-- RLS: 내 기록만 읽기·추가·수정·삭제
alter table public.notes enable row level security;

create policy "본인 기록 읽기" on public.notes
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인 기록 추가" on public.notes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "본인 기록 수정" on public.notes
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "본인 기록 삭제" on public.notes
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 행을 고칠 때마다 updated_at을 지금 시각으로 (user_books 때 만든 함수 재사용)
create trigger notes_set_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();
