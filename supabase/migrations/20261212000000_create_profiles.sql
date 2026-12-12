-- profiles: 사용자 프로필(닉네임, 이메일). PRD 5장, F1
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run (DECISIONS.md 2026-12-12)

create table public.profiles (
  -- auth.users의 id. 계정을 지우면 프로필도 함께 지워진다
  user_id uuid primary key references auth.users (id) on delete cascade,
  nickname text,
  -- 카카오에서 이메일 동의를 받지 않을 수도 있어 비워 둘 수 있게 함 (PRD Q2)
  email text,
  created_at timestamptz not null default now()
);

-- RLS: 내 프로필만 읽기·추가·수정·삭제
alter table public.profiles enable row level security;

create policy "본인 프로필 읽기" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인 프로필 추가" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "본인 프로필 수정" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "본인 프로필 삭제" on public.profiles
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 처음 로그인(가입)하면 프로필 행을 자동으로 만든다.
-- 닉네임은 카카오·구글이 넘겨주는 이름에서 가져온다
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, nickname, email)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'user_name',
      new.raw_user_meta_data ->> 'preferred_username'
    ),
    new.email
  );
  return new;
end;
$$;

-- 이 함수는 가입 때 DB가 자동으로만 실행. 앱(브라우저)에서 직접 부를 수 없게 함
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
