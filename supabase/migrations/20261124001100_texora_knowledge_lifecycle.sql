-- Stage 642: lifecycle and review schedule metadata for educational claims.
create table if not exists public.texora_knowledge_lifecycle (
 id uuid primary key default gen_random_uuid(),
 claim_id uuid not null references public.texora_knowledge_claims(id) on delete cascade,
 lifecycle_state text not null check (lifecycle_state in ('draft','under_review','approved_for_education','published','deprecated','withdrawn')),
 effective_from timestamptz,
 effective_until timestamptz,
 review_due_at timestamptz,
 superseded_by_claim_id uuid references public.texora_knowledge_claims(id) on delete set null,
 transition_note text not null,
 changed_at timestamptz not null default now(),
 changed_by uuid,
 check (effective_until is null or effective_from is null or effective_until > effective_from)
);
create index if not exists texora_knowledge_lifecycle_claim_idx on public.texora_knowledge_lifecycle(claim_id,changed_at desc);
create index if not exists texora_knowledge_lifecycle_review_due_idx on public.texora_knowledge_lifecycle(review_due_at);
alter table public.texora_knowledge_lifecycle enable row level security;
revoke all on public.texora_knowledge_lifecycle from anon, authenticated;
comment on table public.texora_knowledge_lifecycle is 'Educational knowledge lifecycle snapshots and review dates; human controlled.';
