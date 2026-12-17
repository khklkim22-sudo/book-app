-- profiles의 '더 해 보기' 카드 숨김 시각 칸 삭제 (PRD F19 더 해 보기 삭제, DECISIONS 2026-12-17)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run
-- explore_hidden_at 칸과 그 값만 사라진다(카드를 만들지 않아 값은 비어 있음). 다른 칸·데이터·RLS는 그대로

alter table public.profiles
  drop column if exists explore_hidden_at;
