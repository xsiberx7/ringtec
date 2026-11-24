-- Stage 648: link educational knowledge records to source metadata without
-- assuming a physical FK to domain tables that may vary by deployment.
create table if not exists public.texora_knowledge_source_link (
 id uuid primary key default gen_random_uuid(),
 source_reference_id uuid not null references public.texora_source_reference_metadata(id) on delete restrict,
 subject_type text not null check(subject_type in ('technical_claim','knowledge_entry','formula','learning_module')),
 subject_identifier text not null check(length(trim(subject_identifier)) between 1 and 200),
 source_role text not null default 'supporting' check(source_role in ('primary','supporting','contextual','contrasting')),
 locator_override text,
 relationship_note text,
 created_at timestamptz not null default now(),
 created_by uuid,
 unique(source_reference_id, subject_type, subject_identifier, source_role)
);
create index if not exists texora_knowledge_source_subject_idx
 on public.texora_knowledge_source_link(subject_type, subject_identifier);
create index if not exists texora_knowledge_source_reference_idx
 on public.texora_knowledge_source_link(source_reference_id);
alter table public.texora_knowledge_source_link enable row level security;
revoke all on public.texora_knowledge_source_link from public, anon, authenticated;
