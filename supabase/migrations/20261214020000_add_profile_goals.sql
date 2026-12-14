-- profiles에 목표 추가 (PRD F7 독서 기록표·목표, DECISIONS 2026-12-14)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run
-- 기존 칸·데이터는 그대로이고 새 칸 두 개만 생긴다(처음엔 비어 있음 = 목표 없음)
-- 읽기·고치기는 profiles에 이미 있는 RLS(본인 프로필만)를 그대로 따른다

alter table public.profiles
  -- 월 기록일 목표: 한 달에 기록할 날 수(1~31일). 비우면 목표 없음
  add column monthly_record_goal integer check (monthly_record_goal between 1 and 31),
  -- 연간 완독 목표: 한 해에 완독할 권수(1~365권). 비우면 목표 없음
  add column yearly_finish_goal integer check (yearly_finish_goal between 1 and 365);
