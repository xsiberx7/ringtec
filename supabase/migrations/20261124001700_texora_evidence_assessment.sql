-- Stage 650: human-reviewed evidence assessment and source comparison metadata.
create table if not exists public.texora_evidence_assessment (
 id uuid primary key default gen_random_uuid(),
 knowledge_source_link_id uuid not null references public.texora_knowledge_source_link(id) on delete restrict,
 validation_review_id uuid references public.texora_source_validation_review(id) on delete restrict,
 support_level text not null default 'not_assessed'
   check(support_level in ('not_assessed','unsupported','limited','moderate','strong')),
 currency_status text not null default 'unknown'
   check(currency_status in ('unknown','current','aging','outdated')),
 assessment_basis text not null default 'manual_review'
   check(assessment_basis in ('manual_review','documented_method')),
 assessed_at timestamptz,
 rationale text,
 created_at timestamptz not null default now(),
 supersedes_assessment_id uuid references public.texora_evidence_assessment(id) on delete restrict,
 check ((support_level = 'not_assessed' and assessed_at is null) or
        (support_level <> 'not_assessed' and assessed_at is not null))
);
create index if not exists texora_evidence_assessment_link_idx
 on public.texora_evidence_assessment(knowledge_source_link_id, created_at desc);
create index if not exists texora_evidence_assessment_level_idx
 on public.texora_evidence_assessment(support_level, currency_status);

create table if not exists public.texora_source_comparison (
 id uuid primary key default gen_random_uuid(),
 subject_type text not null check(subject_type in ('technical_claim','knowledge_entry','formula','learning_module')),
 subject_identifier text not null check(length(trim(subject_identifier)) between 1 and 200),
 source_reference_a uuid not null references public.texora_source_reference_metadata(id) on delete restrict,
 source_reference_b uuid not null references public.texora_source_reference_metadata(id) on delete restrict,
 comparison_outcome text not null
   check(comparison_outcome in ('supports','contradicts','complements','contextual','incomparable')),
 comparison_scope text not null default 'technical_content'
   check(comparison_scope in ('technical_content','safety','performance','currency','bibliographic')),
 rationale text,
 assessed_at timestamptz not null default now(),
 created_at timestamptz not null default now(),
 check(source_reference_a <> source_reference_b),
 check(source_reference_a < source_reference_b)
);
create index if not exists texora_source_comparison_subject_idx
 on public.texora_source_comparison(subject_type, subject_identifier);
create index if not exists texora_source_comparison_outcome_idx
 on public.texora_source_comparison(comparison_outcome);

alter table public.texora_evidence_assessment enable row level security;
alter table public.texora_source_comparison enable row level security;
revoke all on public.texora_evidence_assessment from public, anon, authenticated;
revoke all on public.texora_source_comparison from public, anon, authenticated;
