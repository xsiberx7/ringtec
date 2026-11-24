-- Stage 633: structured conflict-review workflow for educational technical claims.
-- Classification is assistive; it does not auto-verify technical correctness.
create table if not exists public.texora_claim_review_cases (
  id uuid primary key default gen_random_uuid(),
  topic_code text not null,
  case_title text not null check (char_length(case_title) between 3 and 400),
  case_summary text not null check (char_length(case_summary) between 5 and 5000),
  status text not null default 'open' check (status in ('open','in_review','resolved','dismissed')),
  resolution_note text,
  resolved_at timestamptz,
  reviewer_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.texora_claim_review_members (
  case_id uuid not null references public.texora_claim_review_cases(id) on delete cascade,
  claim_id uuid not null references public.texora_knowledge_claims(id) on delete cascade,
  relation text not null check (relation in ('competing','related','contextual')),
  note text,
  created_at timestamptz not null default now(),
  primary key(case_id,claim_id)
);
create table if not exists public.texora_claim_review_decisions (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.texora_claim_review_cases(id) on delete cascade,
  claim_id uuid not null references public.texora_knowledge_claims(id) on delete cascade,
  decision text not null check (decision in ('retain','revise','withdraw','needs_more_evidence','not_comparable')),
  rationale text not null check (char_length(rationale) between 10 and 3000),
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists texora_review_case_status on public.texora_claim_review_cases(status,updated_at desc);
create index if not exists texora_review_member_claim on public.texora_claim_review_members(claim_id);
create index if not exists texora_review_decision_case on public.texora_claim_review_decisions(case_id,created_at desc);
alter table public.texora_claim_review_cases enable row level security;
alter table public.texora_claim_review_members enable row level security;
alter table public.texora_claim_review_decisions enable row level security;
revoke all on public.texora_claim_review_cases, public.texora_claim_review_members,
  public.texora_claim_review_decisions from anon, authenticated;
-- Access must be mediated through a trusted reviewer service in a future stage.
