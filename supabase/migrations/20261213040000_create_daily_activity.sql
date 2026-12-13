-- daily_activity: 날짜별 기록 수. 홈 숫자 카드·기록표(F5)에서 쓴다. PRD 5장
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run (DECISIONS.md 2026-12-12)
--
-- 표로 저장하지 않고 '뷰'(열 때마다 notes에서 계산)로 만든다.
-- 기록을 지워 그 날 기록이 0개가 되면 그 날 행도 저절로 사라진다 (PRD Q13)
-- '기록한 날' = 기록(notes)의 기록 날짜(record_date, 새벽 4시 기준). 읽은 페이지·완독 처리는 세지 않는다 (PRD Q13)

create view public.daily_activity
  -- 뷰를 여는 사람의 권한으로 notes를 읽는다 → notes의 RLS가 그대로 적용되어 내 기록만 센다
  with (security_invoker = true)
as
select
  user_id,
  record_date as activity_date,
  count(*)::integer as note_count
from public.notes
group by user_id, record_date;

-- 로그인한 사람만 읽을 수 있다(쓰기는 뷰라 불가능). 로그인 안 한 사람(anon)은 막는다
revoke all on public.daily_activity from anon, authenticated;
grant select on public.daily_activity to authenticated;
