-- Stage 645 (reconciled in Stage 656; null-safe in Stage 657): bounded catalog-query contract helpers.
-- Moved to a unique migration version to avoid colliding with Stage 643's catalog tables.
create or replace function public.texora_catalog_query_contract(
  p_query text default null,
  p_limit integer default 20,
  p_offset integer default 0,
  p_sort text default 'relevance'
)
returns jsonb
language sql
immutable
set search_path = pg_catalog
as $$
  select jsonb_build_object(
    'valid', (
      coalesce(length(trim(p_query)),0) <= 160
      and coalesce(p_limit,20) between 1 and 50
      and coalesce(p_offset,0) between 0 and 10000
      and coalesce(p_sort,'relevance') in ('relevance','title','updated')
    ),
    'query', left(trim(coalesce(p_query,'')),160),
    'limit', greatest(1,least(coalesce(p_limit,20),50)),
    'offset', greatest(0,least(coalesce(p_offset,0),10000)),
    'sort', case
      when coalesce(p_sort,'relevance') in ('relevance','title','updated')
        then coalesce(p_sort,'relevance')
      else 'relevance'
    end,
    'issues', to_jsonb(array_remove(array[
      case when coalesce(length(trim(p_query)),0)>160 then 'query_too_long' end,
      case when coalesce(p_limit,20) not between 1 and 50 then 'limit_out_of_range' end,
      case when coalesce(p_offset,0) not between 0 and 10000 then 'offset_out_of_range' end,
      case when coalesce(p_sort,'relevance') not in ('relevance','title','updated') then 'unsupported_sort' end
    ],null))
  );
$$;
revoke all on function public.texora_catalog_query_contract(text,integer,integer,text) from public, anon, authenticated;
