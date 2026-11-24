-- Assertions for the disposable PostgreSQL Supabase migration replay.
do $$
declare
  table_name text;
  texora_tables text[] := array[
    'texora_knowledge_claims',
    'texora_knowledge_sources',
    'texora_claim_evidence',
    'texora_claim_history',
    'texora_claim_review_cases',
    'texora_claim_review_members',
    'texora_claim_review_decisions',
    'texora_claim_contexts',
    'texora_claim_comparisons',
    'texora_unit_definitions',
    'texora_value_validation_rules',
    'texora_formula_specs',
    'texora_formula_input_checks',
    'texora_calculation_reports',
    'texora_formula_source_links',
    'texora_report_integrity_reviews',
    'texora_knowledge_quality_audits',
    'texora_quality_audit_followups',
    'texora_quality_audit_comparisons',
    'texora_knowledge_lifecycle',
    'texora_knowledge_catalog_nodes',
    'texora_knowledge_catalog_links',
    'texora_source_reference_metadata',
    'texora_knowledge_source_link',
    'texora_source_validation_review',
    'texora_evidence_assessment',
    'texora_source_comparison',
    'texora_knowledge_quality_assessment',
    'texora_knowledge_quality_report',
    'texora_knowledge_quality_finding'
  ];
begin
  foreach table_name in array texora_tables loop
    if to_regclass('public.' || table_name) is null then
      raise exception 'Expected TEXORA table is missing: %', table_name;
    end if;
    if not (
      select c.relrowsecurity
      from pg_class c
      where c.oid = to_regclass('public.' || table_name)
    ) then
      raise exception 'Row-level security is not enabled on public.%', table_name;
    end if;
    if has_table_privilege('anon', 'public.' || table_name, 'SELECT')
       or has_table_privilege('authenticated', 'public.' || table_name, 'SELECT')
       or has_table_privilege('anon', 'public.' || table_name, 'INSERT')
       or has_table_privilege('authenticated', 'public.' || table_name, 'INSERT')
       or has_table_privilege('anon', 'public.' || table_name, 'UPDATE')
       or has_table_privilege('authenticated', 'public.' || table_name, 'UPDATE')
       or has_table_privilege('anon', 'public.' || table_name, 'DELETE')
       or has_table_privilege('authenticated', 'public.' || table_name, 'DELETE') then
      raise exception 'A public client role has direct table privileges on public.%', table_name;
    end if;
  end loop;

  if has_function_privilege('anon', 'public.texora_quality_report_list(text,text,text,text,integer,integer)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.texora_quality_report_list(text,text,text,text,integer,integer)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.texora_quality_report_list(text,text,text,text,integer,integer)', 'EXECUTE') then
    raise exception 'Quality report list RPC execute grants are not restricted to service_role';
  end if;

  if has_function_privilege('anon', 'public.texora_quality_report_detail(uuid)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.texora_quality_report_detail(uuid)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.texora_quality_report_detail(uuid)', 'EXECUTE') then
    raise exception 'Quality report detail RPC execute grants are not restricted to service_role';
  end if;

  if has_function_privilege('anon', 'public.texora_catalog_query_contract(text,integer,integer,text)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.texora_catalog_query_contract(text,integer,integer,text)', 'EXECUTE')
     or has_function_privilege('service_role', 'public.texora_catalog_query_contract(text,integer,integer,text)', 'EXECUTE') then
    raise exception 'Catalog query contract helper must remain non-executable by client and service roles';
  end if;
end
$$;
