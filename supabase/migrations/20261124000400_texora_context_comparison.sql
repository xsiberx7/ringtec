-- Stage 635: explicit context and comparability metadata for technical claims.
create table if not exists public.texora_claim_contexts (
 id uuid primary key default gen_random_uuid(),
 claim_id uuid not null references public.texora_knowledge_claims(id) on delete cascade,
 context_key text not null,
 context_value text not null,
 normalized_value text,
 unit_code text,
 created_at timestamptz not null default now(),
 created_by uuid,
 constraint texora_context_key_nonempty check (length(trim(context_key)) > 0),
 constraint texora_context_value_nonempty check (length(trim(context_value)) > 0)
);
create index if not exists texora_claim_contexts_claim_idx on public.texora_claim_contexts(claim_id);
create table if not exists public.texora_claim_comparisons (
 id uuid primary key default gen_random_uuid(),
 claim_a uuid not null references public.texora_knowledge_claims(id) on delete cascade,
 claim_b uuid not null references public.texora_knowledge_claims(id) on delete cascade,
 comparability text not null check (comparability in ('comparable','not_comparable','conditional','undetermined')),
 rationale text not null,
 context_snapshot jsonb not null default '{}'::jsonb,
 assessed_by uuid,
 assessed_at timestamptz not null default now(),
 check (claim_a <> claim_b),
 check (length(trim(rationale)) > 0)
);
create index if not exists texora_claim_comparisons_pair_idx on public.texora_claim_comparisons(claim_a,claim_b);
alter table public.texora_claim_contexts enable row level security;
alter table public.texora_claim_comparisons enable row level security;
revoke all on public.texora_claim_contexts from anon, authenticated;
revoke all on public.texora_claim_comparisons from anon, authenticated;
comment on table public.texora_claim_contexts is 'Stage 635 context descriptors; not operational factory data.';
comment on table public.texora_claim_comparisons is 'Human-recorded comparability assessments; no automated conclusions.';
