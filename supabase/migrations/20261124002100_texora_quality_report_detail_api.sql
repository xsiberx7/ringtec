-- Stage 654: read-only detail endpoint for one TEXORA quality report.
create or replace function public.texora_quality_report_detail(
 p_report_id uuid
) returns jsonb
language sql
stable
security invoker
set search_path = pg_catalog
as $$
 select coalesce((
  select jsonb_build_object(
   'schema_version','1',
   'found',true,
   'report',jsonb_build_object(
    'id',r.id,
    'assessment_id',r.assessment_id,
    'report_version',r.report_version,
    'report_status',r.report_status,
    'generated_at',r.generated_at,
    'summary',r.summary,
    'created_at',r.created_at,
    'supersedes_report_id',r.supersedes_report_id
   ),
   'subject',jsonb_build_object(
    'type',a.subject_type,
    'identifier',a.subject_identifier
   ),
   'assessment',jsonb_build_object(
    'rubric_version',a.rubric_version,
    'status',a.assessment_status,
    'assessed_at',a.assessed_at,
    'scores',jsonb_build_object(
     'source_traceability',a.source_traceability_score,
     'evidence_support',a.evidence_support_score,
     'currency',a.currency_score,
     'consistency',a.consistency_score,
     'completeness',a.completeness_score
    ),
    'rationale',a.rationale
   ),
   'finding_summary',jsonb_build_object(
    'total',count(f.id),
    'open',count(f.id) filter (where f.finding_status='open'),
    'in_review',count(f.id) filter (where f.finding_status='in_review'),
    'resolved',count(f.id) filter (where f.finding_status='resolved'),
    'accepted_risk',count(f.id) filter (where f.finding_status='accepted_risk'),
    'critical',count(f.id) filter (where f.severity='critical')
   ),
   'findings',coalesce(jsonb_agg(
    jsonb_build_object(
     'id',f.id,
     'category',f.finding_category,
     'severity',f.severity,
     'status',f.finding_status,
     'description',f.description,
     'recommended_action',f.recommended_action,
     'resolved_at',f.resolved_at,
     'created_at',f.created_at
    ) order by case f.severity
      when 'critical' then 1 when 'high' then 2 when 'medium' then 3
      when 'low' then 4 else 5 end, f.created_at desc
   ) filter (where f.id is not null),'[]'::jsonb)
  )
  from public.texora_knowledge_quality_report r
  join public.texora_knowledge_quality_assessment a on a.id=r.assessment_id
  left join public.texora_knowledge_quality_finding f on f.report_id=r.id
  where r.id=p_report_id
  group by r.id,a.id
 ),jsonb_build_object('schema_version','1','found',false,'report',null));
$$;

revoke all on function public.texora_quality_report_detail(uuid)
 from public, anon, authenticated;
grant execute on function public.texora_quality_report_detail(uuid)
 to service_role;
