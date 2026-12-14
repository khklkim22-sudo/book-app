-- notes에 감정 칩 추가 (PRD F6, DECISIONS 2026-12-14)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run
-- 기존 기록·칸은 그대로이고 새 칸 하나만 생긴다(기존 기록은 칩 없음 = 빈 목록)

-- 목록 안에 같은 값이 두 번 들어 있지 않은지 확인하는 함수(제약 조건에서 사용)
create function public.text_array_is_distinct(arr text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select count(*) = count(distinct x) from unnest(arr) as x
$$;

alter table public.notes
  -- 감정 칩 목록: empathy(공감)·question(의문)·apply(적용해볼 것)·reread(다시 읽기). 없으면 빈 목록
  add column emotions text[] not null default '{}',
  -- 위 4개 값만 허용
  add constraint notes_emotions_allowed
    check (emotions <@ array['empathy', 'question', 'apply', 'reread']::text[]),
  -- 같은 칩 두 번 금지
  add constraint notes_emotions_distinct
    check (public.text_array_is_distinct(emotions));
