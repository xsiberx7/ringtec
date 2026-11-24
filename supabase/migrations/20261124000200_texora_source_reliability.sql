-- TEXORA educational technical knowledge reliability layer (Stage 632).
-- Standalone schema; it stores reference/education claims, never live factory operations.
create table if not exists public.texora_knowledge_claims (
  id uuid primary key default gen_random_uuid(),
  topic_code text not null check (char_length(topic_code) between 2 and 120),
  claim_text text not null check (char_length(claim_text) between 8 and 5000),
  context_data jsonb not null default '{}'::jsonb,
  status text not null default 'unverified'
    check (status in ('unverified','reviewed','verified','withdrawn')),
  conflict_group uuid,
  version integer not null default 1 check (version > 0),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists texora_claim_topic on public.texora_knowledge_claims(topic_code);
create index if not exists texora_claim_status on public.texora_knowledge_claims(status);
create index if not exists texora_claim_conflict on public.texora_knowledge_claims(conflict_group);

create table if not exists public.texora_knowledge_sources (
  id uuid primary key default gen_random_uuid(),
  source_type text not null check (source_type in ('standard','textbook','manufacturer','research','web','expert','other')),
  title text not null check (char_length(title) between 2 and 500),
  publisher text,
  url text,
  citation text,
  publication_date date,
  accessed_at timestamptz,
  reliability_note text,
  created_at timestamptz not null default now(),
  check (url is null or url ~ '^https?://')
);
create table if not exists public.texora_claim_evidence (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.texora_knowledge_claims(id) on delete cascade,
  source_id uuid not null references public.texora_knowledge_sources(id) on delete restrict,
  evidence_excerpt text check (evidence_excerpt is null or char_length(evidence_excerpt) <= 2000),
  evidence_locator text,
  support_type text not null check (support_type in ('supports','contradicts','context')),
  created_at timestamptz not null default now(),
  unique(claim_id,source_id,evidence_locator,support_type)
);
create index if not exists texora_evidence_claim on public.texora_claim_evidence(claim_id);
create table if not exists public.texora_claim_history (
  id bigint generated always as identity primary key,
  claim_id uuid not null references public.texora_knowledge_claims(id) on delete cascade,
  version integer not null,
  claim_text text not null,
  context_data jsonb not null,
  status text not null,
  change_note text not null check (char_length(change_note) between 3 and 1000),
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(claim_id,version)
);
alter table public.texora_knowledge_claims enable row level security;
alter table public.texora_knowledge_sources enable row level security;
alter table public.texora_claim_evidence enable row level security;
alter table public.texora_claim_history enable row level security;
revoke all on public.texora_knowledge_claims, public.texora_knowledge_sources,
  public.texora_claim_evidence, public.texora_claim_history from anon, authenticated;
-- Access intentionally remains mediated by future trusted service/RPC layers.
