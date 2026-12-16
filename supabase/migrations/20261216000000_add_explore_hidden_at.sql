-- profiles에 '더 해 보기' 카드 숨김 시각 추가 (PRD F19 더 해 보기, DECISIONS 2026-12-16)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run
-- 기존 칸·데이터는 그대로이고 새 칸 하나만 생긴다(처음엔 비어 있음 = 카드를 숨기지 않음)
-- 읽기·고치기는 profiles에 이미 있는 RLS(본인 프로필만)를 그대로 따른다

alter table public.profiles
  -- 홈 '더 해 보기' 카드에서 [그만 보기]를 누른 시각. 비어 있으면 카드를 숨기지 않은 것
  add column explore_hidden_at timestamptz;
