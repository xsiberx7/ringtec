-- Stage 649: explicit review state for source metadata and subject/source links.
create table if not exists public.texora_source_validation_review (
 id uuid primary key default gen_random_uuid(),
 source_reference_id uuid not null references public.texora_source_reference_metadata(id) on delete restrict,
 knowledge_source_link_id uuid references public.texora_knowledge_source_link(id) on delete restrict,
 review_status text not null check(review_status in ('unreviewed','pending','verified','needs_revision','rejected','conflicting')),
 review_scope text not null default 'bibliographic' check(review_scope in ('bibliographic','relevance','technical_support','currency')),
 reviewer_reference text,
 reviewed_at timestamptz,
 review_note text,
 supersedes_review_id uuid references public.texora_source_validation_review(id) on delete restrict,
 created_at timestamptz not null default now(),
 check ((review_status = 'unreviewed' and reviewed_at is null) or
        (review_status <> 'unreviewed' and reviewed_at is not null))
);
create index if not exists texora_source_review_source_idx
 on public.texora_source_validation_review(source_reference_id, created_at desc);
create index if not exists texora_source_review_link_idx
 on public.texora_source_validation_review(knowledge_source_link_id, created_at desc);
alter table public.texora_source_validation_review enable row level security;
revoke all on public.texora_source_validation_review from public, anon, authenticated;
