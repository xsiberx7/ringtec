-- Stage 639: educational formula/source/report integrity metadata.
create table if not exists public.texora_formula_source_links (
 id uuid primary key default gen_random_uuid(),
 formula_code text not null,
 formula_version integer not null check (formula_version > 0),
 source_ref text not null,
 link_role text not null check (link_role in ('basis','example','limitation','safety','context')),
 rationale text not null,
 created_at timestamptz not null default now(),
 created_by uuid,
 unique(formula_code,formula_version,source_ref,link_role)
);
create table if not exists public.texora_report_integrity_reviews (
 id uuid primary key default gen_random_uuid(),
 report_id uuid not null references public.texora_calculation_reports(id) on delete cascade,
 integrity_state text not null check (integrity_state in ('consistent','missing_source','version_mismatch','context_mismatch','needs_review')),
 checks jsonb not null default '[]'::jsonb check (jsonb_typeof(checks)='array'),
 reviewer_rationale text not null,
 reviewed_at timestamptz not null default now(),
 reviewed_by uuid
);
alter table public.texora_formula_source_links enable row level security;
alter table public.texora_report_integrity_reviews enable row level security;
revoke all on public.texora_formula_source_links from anon, authenticated;
revoke all on public.texora_report_integrity_reviews from anon, authenticated;
comment on table public.texora_formula_source_links is 'Educational traceability/review metadata; trusted API and human review required, not operational records.';
comment on table public.texora_report_integrity_reviews is 'Educational traceability/review metadata; trusted API and human review required, not operational records.';
