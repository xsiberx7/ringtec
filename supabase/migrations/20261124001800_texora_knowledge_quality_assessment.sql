-- Stage 651: transparent, versioned quality rubric for educational knowledge.
create table if not exists public.texora_knowledge_quality_assessment (
 id uuid primary key default gen_random_uuid(),
 subject_type text not null check(subject_type in ('technical_claim','knowledge_entry','formula','learning_module')),
 subject_identifier text not null check(length(trim(subject_identifier)) between 1 and 200),
 rubric_version text not null default '1.0' check(length(trim(rubric_version)) between 1 and 20),
 source_traceability_score smallint not null check(source_traceability_score between 0 and 4),
 evidence_support_score smallint not null check(evidence_support_score between 0 and 4),
 currency_score smallint not null check(currency_score between 0 and 4),
 consistency_score smallint not null check(consistency_score between 0 and 4),
 completeness_score smallint not null check(completeness_score between 0 and 4),
 assessment_status text not null default 'draft'
   check(assessment_status in ('draft','reviewed','approved','needs_attention')),
 assessed_at timestamptz,
 rationale text,
 created_at timestamptz not null default now(),
 supersedes_assessment_id uuid references public.texora_knowledge_quality_assessment(id) on delete restrict,
 check ((assessment_status = 'draft' and assessed_at is null) or
        (assessment_status <> 'draft' and assessed_at is not null))
);
create index if not exists texora_knowledge_quality_subject_idx
 on public.texora_knowledge_quality_assessment(subject_type, subject_identifier, created_at desc);
create index if not exists texora_knowledge_quality_status_idx
 on public.texora_knowledge_quality_assessment(assessment_status);
alter table public.texora_knowledge_quality_assessment enable row level security;
revoke all on public.texora_knowledge_quality_assessment from public, anon, authenticated;
