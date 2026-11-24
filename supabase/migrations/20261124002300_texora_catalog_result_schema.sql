-- Stage 646 (reconciled in Stage 656): standard educational catalog result envelope.
-- Moved to a unique migration version to avoid colliding with Stage 644's indexes.
create or replace function public.texora_catalog_result_envelope(
 p_items jsonb default '[]'::jsonb,
 p_total integer default 0,
 p_query text default null,
 p_page integer default 1,
 p_page_size integer default 20
) returns jsonb language sql immutable set search_path=pg_catalog as $$
 select jsonb_build_object(
  'schema_version','1',
  'items',case when jsonb_typeof(p_items)='array' then p_items else '[]'::jsonb end,
  'total',greatest(coalesce(p_total,0),0),
  'query',left(trim(coalesce(p_query,'')),160),
  'page',greatest(coalesce(p_page,1),1),
  'page_size',greatest(1,least(coalesce(p_page_size,20),50)),
  'has_more',greatest(coalesce(p_total,0),0) > (greatest(coalesce(p_page,1),1)-1)*greatest(1,least(coalesce(p_page_size,20),50))
 );
$$;
revoke all on function public.texora_catalog_result_envelope(jsonb,integer,text,integer,integer) from public,anon,authenticated;
