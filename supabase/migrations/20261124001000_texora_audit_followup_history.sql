-- Stage 641: quality audit follow-up and historical comparison metadata.
create table if not exists public.texora_quality_audit_followups (
 id uuid primary key default gen_random_uuid(),
 prior_audit_id uuid not null references public.texora_knowledge_quality_audits(id) on delete cascade,
 followup_audit_id uuid references public.texora_knowledge_quality_audits(id) on delete set null,
 finding_key text not null,
 status text not null check (status in ('open','addressed','recheck_needed','accepted_with_rationale')),
 correction_note text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 created_by uuid,
 updated_by uuid
);
create index if not exists texora_quality_followups_prior_idx on public.texora_quality_audit_followups(prior_audit_id);
create index if not exists texora_quality_followups_status_idx on public.texora_quality_audit_followups(status);
create table if not exists public.texora_quality_audit_comparisons (
 id uuid primary key default gen_random_uuid(),
 previous_audit_id uuid not null references public.texora_knowledge_quality_audits(id) on delete cascade,
 current_audit_id uuid not null references public.texora_knowledge_quality_audits(id) on delete cascade,
 comparison_summary jsonb not null default '[]'::jsonb check (jsonb_typeof(comparison_summary)='array'),
 reviewer_note text not null,
 compared_at timestamptz not null default now(),
 compared_by uuid,
 unique(previous_audit_id,current_audit_id)
);
alter table public.texora_quality_audit_followups enable row level security;
alter table public.texora_quality_audit_comparisons enable row level security;
revoke all on public.texora_quality_audit_followups from anon, authenticated;
revoke all on public.texora_quality_audit_comparisons from anon, authenticated;
comment on table public.texora_quality_audit_followups is 'Human-managed educational quality audit follow-up metadata.';
comment on table public.texora_quality_audit_comparisons is 'Human-managed educational quality audit comparison metadata.';
