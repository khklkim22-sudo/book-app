-- user_books에 별점·한줄평 추가 ('완독 처리', PRD F2·Q7)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run
-- 기존 칸·데이터는 그대로이고 새 칸 두 개만 생긴다(기존 책은 비어 있음)

alter table public.user_books
  -- 별점: 1점 단위 1~5. 완독 처리 전에는 비어 있음
  add column rating smallint check (rating between 1 and 5),
  -- 한줄평: 최대 100자. 쓰지 않으면 비움(null). 빈 글자('')는 저장하지 않음
  add column one_line_review text check (one_line_review <> '' and char_length(one_line_review) <= 100);
