-- ai_chat_usage: AI 대화에서 하루에 몇 번 질문했는지 센다 (PRD F9: 한 사람당 하루 5회)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run (DECISIONS.md 2026-12-12)
-- 질문·답 내용은 담지 않는다. 사람·날짜·횟수(숫자)만 담는다 (대화는 저장하지 않음, DECISIONS.md 2026-12-15)
-- 사진 추출 횟수(photo_extract_usage)와 같은 방식

create table public.ai_chat_usage (
  -- 누구의 횟수인지. 계정을 지우면 함께 지워진다
  user_id uuid not null references auth.users (id) on delete cascade,
  -- 어느 날의 횟수인지(한국 시간 새벽 4시 기준)
  usage_date date not null,
  -- 그날 질문한 횟수
  count integer not null default 0 check (count >= 0),
  primary key (user_id, usage_date)
);

-- RLS: 내 횟수만 볼 수 있다("오늘 N회 남음" 표시에 씀)
-- 추가·수정·삭제 정책은 일부러 만들지 않는다: 사용자가 직접 횟수를 줄이거나 지울 수 없게
alter table public.ai_chat_usage enable row level security;

create policy "본인 AI 대화 횟수 읽기" on public.ai_chat_usage
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- 횟수 1 올리기: 오늘 횟수가 한도보다 적으면 1 올리고 true, 이미 한도면 그대로 두고 false
-- 한 번에 처리해서, 동시에 여러 번 보내도 한도를 넘지 않는다
-- 한도 값(5)은 앱 코드에 있다. 그래서 이 함수는 서버(비밀 키)만 부를 수 있게 한다
create function public.use_ai_chat(p_user_id uuid, p_limit integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := ((now() at time zone 'Asia/Seoul') - interval '4 hours')::date;
  new_count integer;
begin
  insert into public.ai_chat_usage as u (user_id, usage_date, count)
  values (p_user_id, today, 1)
  on conflict (user_id, usage_date) do update
    set count = u.count + 1
    where u.count < p_limit
  returning u.count into new_count;

  return new_count is not null;
end;
$$;

-- 로그인한 사용자·비로그인 사용자는 이 함수를 부를 수 없다(서버의 비밀 키만)
revoke execute on function public.use_ai_chat(uuid, integer) from public, anon, authenticated;
grant execute on function public.use_ai_chat(uuid, integer) to service_role;
