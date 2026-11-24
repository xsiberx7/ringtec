-- Stage 647: structured source-reference metadata for educational content.
create table if not exists public.texora_source_reference_metadata (
 id uuid primary key default gen_random_uuid(),
 source_type text not null check(source_type in ('manual','book','article','standard','manufacturer_document','course','web_reference','other')),
 source_identifier text,
 title text not null check(length(trim(title)) between 1 and 300),
 publisher_or_author text,
 publication_date date,
 revision_label text,
 locator text,
 url text,
 description text,
 created_at timestamptz not null default now(),
 created_by uuid
);
create index if not exists texora_source_reference_type_idx on public.texora_source_reference_metadata(source_type);
create index if not exists texora_source_reference_identifier_idx on public.texora_source_reference_metadata(source_identifier);
alter table public.texora_source_reference_metadata enable row level security;
revoke all on public.texora_source_reference_metadata from public, anon, authenticated;
