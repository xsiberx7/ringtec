-- Stage 638: calculation report metadata and traceability.
create table if not exists public.texora_calculation_reports (
 id uuid primary key default gen_random_uuid(),
 formula_code text not null,
 formula_version integer not null,
 validation_state text not null check (validation_state in ('valid','invalid','incomplete','needs_review')),
 input_summary jsonb not null,
 result_summary jsonb,
 unit_summary jsonb not null default '{}'::jsonb,
 assumptions jsonb not null default '[]'::jsonb,
 warnings jsonb not null default '[]'::jsonb,
 source_refs jsonb not null default '[]'::jsonb,
 report_schema_version integer not null default 1,
 created_at timestamptz not null default now(),
 created_by uuid,
 check (formula_version > 0 and report_schema_version > 0),
 check (jsonb_typeof(input_summary)='object'),
 check (result_summary is null or jsonb_typeof(result_summary)='object'),
 check (jsonb_typeof(unit_summary)='object'),
 check (jsonb_typeof(assumptions)='array'),
 check (jsonb_typeof(warnings)='array'),
 check (jsonb_typeof(source_refs)='array')
);
alter table public.texora_calculation_reports enable row level security;
revoke all on public.texora_calculation_reports from anon, authenticated;
comment on table public.texora_calculation_reports is 'Traceable educational calculation report snapshots; not operational factory records.';
