-- Stage 634: revision history snapshots and proposed revision workflow.
create table if not exists public.texora_claim_revision_proposals (
 id uuid primary key default gen_random_uuid(),
 claim_id uuid not null references public.texora_knowledge_claims(id) on delete cascade,
 proposed_text text not null check (char_length(proposed_text) between 8 and 5000),
 proposed_context jsonb not null default '{}'::jsonb,
 proposal_note text not null check (char_length(proposal_note) between 5 and 1000),
 status text not null default 'pending' check (status in ('pending','accepted','rejected','withdrawn')),
 proposer_id uuid references auth.users(id) on delete set null,
 reviewer_id uuid references auth.users(id) on delete set null,
 review_note text,
 created_at timestamptz not null default now(),
 reviewed_at timestamptz
);
create index if not exists texora_revision_proposals_claim on public.texora_claim_revision_proposals(claim_id,created_at desc);
create index if not exists texora_revision_proposals_status on public.texora_claim_revision_proposals(status,created_at);
-- Preserve a snapshot before any edit; the history row holds the prior version.
create or replace function public.texora_snapshot_claim_before_update()
returns trigger language plpgsql set search_path = ''
as $$
begin
 if (new.claim_text is distinct from old.claim_text or new.context_data is distinct from old.context_data or new.status is distinct from old.status) then
  insert into public.texora_claim_history(claim_id,version,claim_text,context_data,status,change_note,changed_by)
  values(old.id,old.version,old.claim_text,old.context_data,old.status,
    'Automatic prior-version snapshot',coalesce(new.updated_by,auth.uid()));
  new.version := old.version + 1;
  new.updated_at := now();
 end if;
 return new;
end;
$$;
drop trigger if exists texora_claim_snapshot_trigger on public.texora_knowledge_claims;
create trigger texora_claim_snapshot_trigger before update on public.texora_knowledge_claims
for each row execute function public.texora_snapshot_claim_before_update();
alter table public.texora_claim_revision_proposals enable row level security;
revoke all on public.texora_claim_revision_proposals from anon, authenticated;
revoke all on function public.texora_snapshot_claim_before_update() from public, anon, authenticated;
-- Trusted review API to manage proposals and accept revisions will be added later.
