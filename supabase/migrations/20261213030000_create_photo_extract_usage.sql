-- photo_extract_usage: 사진 문장 추출을 하루에 몇 번 썼는지 센다 (PRD F3, Q10: 한 사람당 하루 20회)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run (DECISIONS.md 2026-12-12)
-- 사진은 담지 않는다. 사람·날짜·횟수(숫자)만 담는다 (PRD 데이터 규칙: 사진 원본 저장 안 함)

create table public.photo_extract_usage (
  -- 누구의 횟수인지. 계정을 지우면 함께 지워진다
  user_id uuid not null references auth.users (id) on delete cascade,
  -- 어느 날의 횟수인지(한국 시간 새벽 4시 기준)
  usage_date date not null,
  -- 그날 쓴 횟수
  count integer not null default 0 check (count >= 0),
  primary key (user_id, usage_date)
);

-- RLS: 내 횟수만 볼 수 있다
-- 추가·수정·삭제 정책은 일부러 만들지 않는다: 사용자가 직접 횟수를 줄이거나 지울 수 없게
alter table public.photo_extract_usage enable row level security;

create policy "본인 사용 횟수 읽기" on public.photo_extract_usage
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- 횟수 1 올리기: 오늘 횟수가 한도보다 적으면 1 올리고 true, 이미 한도면 그대로 두고 false
-- 한 번에 처리해서, 동시에 여러 번 눌러도 한도를 넘지 않는다
-- 한도 값(20)은 앱 코드에 있다(TECH_STACK Q4). 그래서 이 함수는 서버(비밀 키)만 부를 수 있게 한다
create function public.use_photo_extract(p_user_id uuid, p_limit integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := ((now() at time zone 'Asia/Seoul') - interval '4 hours')::date;
  new_count integer;
begin
  insert into public.photo_extract_usage as u (user_id, usage_date, count)
  values (p_user_id, today, 1)
  on conflict (user_id, usage_date) do update
    set count = u.count + 1
    where u.count < p_limit
  returning u.count into new_count;

  return new_count is not null;
end;
$$;

-- 로그인한 사용자·비로그인 사용자는 이 함수를 부를 수 없다(서버의 비밀 키만)
revoke execute on function public.use_photo_extract(uuid, integer) from public, anon, authenticated;
grant execute on function public.use_photo_extract(uuid, integer) to service_role;
