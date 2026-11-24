-- Stage 640: human-managed educational knowledge quality audit.
create table if not exists public.texora_knowledge_quality_audits (
 id uuid primary key default gen_random_uuid(),
 claim_id uuid not null references public.texora_knowledge_claims(id) on delete cascade,
 audit_schema_version integer not null default 1 check (audit_schema_version > 0),
 completeness_state text not null check (completeness_state in ('complete','missing_fields','needs_review')),
 source_state text not null check (source_state in ('adequate','missing','weak','needs_review')),
 context_state text not null check (context_state in ('adequate','missing','ambiguous','needs_review')),
 consistency_state text not null check (consistency_state in ('consistent','conflict_detected','undetermined','needs_review')),
 checklist jsonb not null default '[]'::jsonb check (jsonb_typeof(checklist)='array'),
 findings jsonb not null default '[]'::jsonb check (jsonb_typeof(findings)='array'),
 reviewer_rationale text not null,
 audited_at timestamptz not null default now(),
 audited_by uuid
);
create index if not exists texora_knowledge_quality_audits_claim_idx on public.texora_knowledge_quality_audits(claim_id,audited_at desc);
alter table public.texora_knowledge_quality_audits enable row level security;
revoke all on public.texora_knowledge_quality_audits from anon, authenticated;
comment on table public.texora_knowledge_quality_audits is 'Human-managed educational claim quality audits, not operational factory records.';
