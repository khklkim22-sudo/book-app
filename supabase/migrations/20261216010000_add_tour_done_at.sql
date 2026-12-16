-- profiles에 '따라 하기'를 끝내거나 건너뛴 시각 추가 (PRD F20 따라 하기, DECISIONS 2026-12-16)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run
-- 기존 칸·데이터는 그대로이고 새 칸 하나만 생긴다(처음엔 비어 있음 = 아직 끝내거나 건너뛰지 않음)
-- 읽기·고치기는 profiles에 이미 있는 RLS(본인 프로필만)를 그대로 따른다

alter table public.profiles
  -- 따라 하기 끝 말풍선의 [시작하기] 또는 [건너뛰기]를 누른 시각. 비어 있으면 첫 걸음 전일 때 홈에서 자동으로 시작
  add column tour_done_at timestamptz;
