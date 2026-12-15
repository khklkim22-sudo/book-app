-- notes에 의미 검색용 벡터 추가 (PRD F10, DECISIONS 2026-12-15)
-- 실행: Supabase 관리 화면 > SQL Editor에 이 파일 내용을 붙여 넣고 Run
-- 기존 기록·칸은 그대로이고 새 칸 하나만 생긴다(기존 기록은 벡터 없음 = 비움. 검색할 때 앱이 채운다)

-- pgvector 켜기: 숫자 목록(벡터)을 담고 서로 얼마나 가까운지 계산하는 기능. 이미 켜져 있으면 그대로
create extension if not exists vector with schema extensions;

-- 의미 검색용 벡터: 밑줄 문장 + 내 생각을 OpenAI text-embedding-3-small로 바꾼 숫자 1536개. 아직 없으면 비움
alter table public.notes
  add column embedding extensions.vector(1536);

-- 밑줄 문장이나 내 생각을 고치면 벡터를 비운다(옛 내용으로 찾아지지 않게. 검색할 때 앱이 다시 채운다)
-- 같은 수정에서 벡터도 함께 새로 넣은 경우에는 비우지 않는다
create function public.clear_note_embedding()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (new.quote is distinct from old.quote or new.thought is distinct from old.thought)
     and new.embedding is not distinct from old.embedding then
    new.embedding := null;
  end if;
  return new;
end;
$$;

create trigger notes_clear_embedding
  before update on public.notes
  for each row execute function public.clear_note_embedding();

-- 뜻이 비슷한 기록 찾기: 검색어 벡터와 가까운 내 기록을 가까운 순서로 돌려준다
--   p_query: 검색어 벡터 / p_count: 최대 개수(50개까지) / p_min_similarity: 이 값보다 덜 비슷하면 뺀다(0~1, 앱 상수)
--   p_exclude_ids: 뺄 기록(글자 일치 결과에 이미 나온 것) / p_emotion: 감정 칩을 고르면 그 칩이 붙은 기록만
-- security invoker: 부른 사람의 권한으로 실행되어 notes의 RLS(내 기록만)를 그대로 따른다
-- 기록 수가 적어 색인 없이 전부 비교한다. 기록이 아주 많아지면 그때 색인(HNSW)을 붙인다
create function public.match_notes(
  p_query extensions.vector,
  p_count integer,
  p_min_similarity double precision,
  p_exclude_ids uuid[] default '{}',
  p_emotion text default null
)
returns table (id uuid, similarity double precision)
language sql
stable
security invoker
set search_path = ''
as $$
  select n.id, 1 - (n.embedding operator(extensions.<=>) p_query) as similarity
  from public.notes as n
  where n.user_id = (select auth.uid())
    and n.embedding is not null
    and not (n.id = any (p_exclude_ids))
    and (p_emotion is null or p_emotion = any (n.emotions))
    and 1 - (n.embedding operator(extensions.<=>) p_query) >= p_min_similarity
  order by n.embedding operator(extensions.<=>) p_query
  limit least(p_count, 50)
$$;

-- 로그인한 사용자만 부를 수 있다(비로그인 사용자는 불가)
revoke execute on function public.match_notes(extensions.vector, integer, double precision, uuid[], text) from public, anon;
grant execute on function public.match_notes(extensions.vector, integer, double precision, uuid[], text) to authenticated;
