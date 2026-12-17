-- 백업 파일 되살리기 함수 (PRD F21, DECISIONS 2026-12-17)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run
-- 테이블은 바꾸지 않는다. 함수 하나만 생긴다

-- import_backup(p_books): 백업 파일의 books 목록(JSON 배열)을 받아 내 서재·기록에 넣는다
--   - 책 하나 = { isbn, title, authors, publisher, thumbnail_url, total_pages, status, current_page,
--                started_at, finished_at, stopped_at, rating, one_line_review, created_at, notes: [...] }
--   - 기록 하나 = { quote, thought, page, source, record_date, emotions, created_at }
-- 겹치면 건너뛴다(PRD Q43)
--   - 같은 책: ISBN이 같으면. ISBN이 없으면 제목 + 저자가 같으면. 이미 있는 책의 정보는 바꾸지 않고 새 기록만 붙인다
--   - 같은 기록: 같은 책 + 기록 날짜 + 밑줄 문장 + 내 생각이 모두 같으면. 파일 안에서 겹친 것도 하나만 들어간다
-- 전부 아니면 하나도 안 함: 함수 하나가 한 번에(한 트랜잭션) 실행되어, 중간에 값 하나라도 테이블 규칙
--   (별점 1~5, 감정 칩 4가지, 읽은 페이지 ≤ 전체 쪽수 등)에 걸리면 그때까지 넣은 것도 모두 취소된다
-- security invoker: 부른 사람의 권한으로 실행되어 user_books·notes의 RLS(내 데이터만)를 그대로 따른다.
--   user_id는 파일 값이 아니라 auth.uid()(로그인한 나)로만 채운다
-- 돌려주는 값: { "books_added", "books_skipped", "notes_added", "notes_skipped" } 개수
create function public.import_backup(p_books jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  b jsonb;
  n jsonb;
  v_isbn text;
  v_title text;
  v_authors text[];
  v_book_id uuid;
  v_quote text;
  v_thought text;
  v_record_date date;
  books_added integer := 0;
  books_skipped integer := 0;
  notes_added integer := 0;
  notes_skipped integer := 0;
begin
  if v_uid is null then
    raise exception '로그인이 필요해요';
  end if;
  if jsonb_typeof(p_books) is distinct from 'array' then
    raise exception 'books는 목록이어야 해요';
  end if;

  for b in select value from jsonb_array_elements(p_books)
  loop
    v_isbn := b ->> 'isbn';
    v_title := b ->> 'title';
    v_authors := coalesce(array(select jsonb_array_elements_text(coalesce(b -> 'authors', '[]'::jsonb))), '{}');

    -- 같은 책이 이미 있는지(이 파일에서 앞서 넣은 책 포함). 여러 권이면 먼저 담은 책
    select ub.id into v_book_id
    from public.user_books as ub
    where ub.user_id = v_uid
      and (
        (v_isbn is not null and ub.isbn = v_isbn)
        or (v_isbn is null and ub.title = v_title and ub.authors = v_authors)
      )
    order by ub.created_at
    limit 1;

    if v_book_id is null then
      insert into public.user_books (
        user_id, isbn, title, authors, publisher, thumbnail_url, total_pages, status, current_page,
        started_at, finished_at, stopped_at, rating, one_line_review, created_at
      ) values (
        v_uid, v_isbn, v_title, v_authors, b ->> 'publisher', b ->> 'thumbnail_url',
        (b ->> 'total_pages')::integer, b ->> 'status', coalesce((b ->> 'current_page')::integer, 0),
        (b ->> 'started_at')::date, (b ->> 'finished_at')::date, (b ->> 'stopped_at')::date,
        (b ->> 'rating')::smallint, b ->> 'one_line_review',
        coalesce((b ->> 'created_at')::timestamptz, now())
      )
      returning id into v_book_id;
      books_added := books_added + 1;
    else
      books_skipped := books_skipped + 1;
    end if;

    for n in select value from jsonb_array_elements(coalesce(b -> 'notes', '[]'::jsonb))
    loop
      v_quote := n ->> 'quote';
      v_thought := n ->> 'thought';
      v_record_date := (n ->> 'record_date')::date;

      if exists (
        select 1 from public.notes as x
        where x.user_book_id = v_book_id
          and x.record_date = v_record_date
          and x.quote is not distinct from v_quote
          and x.thought is not distinct from v_thought
      ) then
        notes_skipped := notes_skipped + 1;
      else
        insert into public.notes (
          user_id, user_book_id, quote, thought, page, source, record_date, emotions, created_at
        ) values (
          v_uid, v_book_id, v_quote, v_thought, (n ->> 'page')::integer,
          coalesce(n ->> 'source', 'manual'), v_record_date,
          coalesce(array(select jsonb_array_elements_text(coalesce(n -> 'emotions', '[]'::jsonb))), '{}'),
          coalesce((n ->> 'created_at')::timestamptz, now())
        );
        notes_added := notes_added + 1;
      end if;
    end loop;
  end loop;

  return jsonb_build_object(
    'books_added', books_added,
    'books_skipped', books_skipped,
    'notes_added', notes_added,
    'notes_skipped', notes_skipped
  );
end;
$$;

-- 로그인한 사용자만 부를 수 있다(비로그인 사용자는 불가)
revoke execute on function public.import_backup(jsonb) from public, anon;
grant execute on function public.import_backup(jsonb) to authenticated;
