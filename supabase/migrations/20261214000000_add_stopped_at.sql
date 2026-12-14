-- user_books에 중단 날짜 추가 (홈 기록표 '중단한 날', PRD F2·F5, DECISIONS 2026-12-14)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run
-- 기존 칸·데이터는 그대로이고 새 칸 하나만 생긴다(기존 책은 비어 있음: 이미 중단한 책도 날짜를 알 수 없어 비움)

alter table public.user_books
  -- 중단 날짜: 상태를 '중단'으로 바꾼 날(새벽 4시 기준, 앱의 서버 코드가 넣음). 다른 상태로 바꿔도 지우지 않는다
  add column stopped_at date;
