-- Stage 653: bounded, read-only quality-report API for trusted server callers.
create or replace function public.texora_quality_report_list(
 p_report_status text default null,
 p_finding_severity text default null,
 p_subject_type text default null,
 p_subject_identifier text default null,
 p_limit integer default 20,
 p_offset integer default 0
) returns jsonb
language sql
stable
security invoker
set search_path = pg_catalog
as $$
 with filtered as (
  select r.id, r.assessment_id, r.report_version, r.report_status,
         r.generated_at, r.summary, a.subject_type, a.subject_identifier,
         count(*) over() as total_count
  from public.texora_knowledge_quality_report r
  join public.texora_knowledge_quality_assessment a on a.id = r.assessment_id
  where (p_report_status is null or r.report_status = p_report_status)
    and (p_subject_type is null or a.subject_type = p_subject_type)
    and (p_subject_identifier is null or a.subject_identifier = p_subject_identifier)
    and (p_finding_severity is null or exists (
      select 1 from public.texora_knowledge_quality_finding f
      where f.report_id = r.id and f.severity = p_finding_severity
    ))
 ),
 filtered_count as (select count(*)::integer as total from filtered),
 page_rows as (
  select * from filtered
  order by generated_at desc, id desc
  limit greatest(1, least(coalesce(p_limit,20),50))
  offset greatest(0, least(coalesce(p_offset,0),10000))
 ),
 items as (
  select coalesce(jsonb_agg(
   jsonb_build_object(
    'id',p.id,'assessment_id',p.assessment_id,
    'report_version',p.report_version,'report_status',p.report_status,
    'generated_at',p.generated_at,'summary',p.summary,
    'subject_type',p.subject_type,'subject_identifier',p.subject_identifier,
    'findings',coalesce((
      select jsonb_agg(jsonb_build_object(
       'id',f.id,'category',f.finding_category,'severity',f.severity,
       'status',f.finding_status,'description',f.description,
       'recommended_action',f.recommended_action,'resolved_at',f.resolved_at
      ) order by case f.severity
        when 'critical' then 1 when 'high' then 2 when 'medium' then 3
        when 'low' then 4 else 5 end, f.created_at desc)
      from public.texora_knowledge_quality_finding f
      where f.report_id=p.id
    ),'[]'::jsonb)
   ) order by p.generated_at desc,p.id desc
  ),'[]'::jsonb) as rows,
  (select total from filtered_count) as total
  from page_rows p
 )
 select jsonb_build_object(
  'schema_version','1',
  'items',items.rows,
  'total',items.total,
  'limit',greatest(1,least(coalesce(p_limit,20),50)),
  'offset',greatest(0,least(coalesce(p_offset,0),10000)),
  'has_more',items.total > greatest(0,least(coalesce(p_offset,0),10000)) + jsonb_array_length(items.rows)
 )
 from items;
$$;

revoke all on function public.texora_quality_report_list(text,text,text,text,integer,integer)
 from public, anon, authenticated;
grant execute on function public.texora_quality_report_list(text,text,text,text,integer,integer)
 to service_role;
