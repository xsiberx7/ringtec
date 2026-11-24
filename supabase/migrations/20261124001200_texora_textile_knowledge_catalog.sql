-- Stage 643: educational knowledge catalog taxonomy and cross-topic links.
create table if not exists public.texora_knowledge_catalog_nodes (
 id uuid primary key default gen_random_uuid(),
 node_code text not null unique,
 title text not null,
 node_type text not null check (node_type in ('category','topic','machine','process','material','calculation','training_module')),
 parent_node_id uuid references public.texora_knowledge_catalog_nodes(id) on delete set null,
 description text not null default '',
 tags jsonb not null default '[]'::jsonb check (jsonb_typeof(tags)='array'),
 created_at timestamptz not null default now(),
 created_by uuid
);
create table if not exists public.texora_knowledge_catalog_links (
 id uuid primary key default gen_random_uuid(),
 source_node_id uuid not null references public.texora_knowledge_catalog_nodes(id) on delete cascade,
 target_node_id uuid not null references public.texora_knowledge_catalog_nodes(id) on delete cascade,
 link_type text not null check (link_type in ('related','prerequisite','explains','applies_to','includes','used_in_training')),
 rationale text not null default '',
 created_at timestamptz not null default now(),
 created_by uuid,
 check (source_node_id <> target_node_id),
 unique(source_node_id,target_node_id,link_type)
);
create index if not exists texora_catalog_nodes_parent_idx on public.texora_knowledge_catalog_nodes(parent_node_id);
create index if not exists texora_catalog_links_source_idx on public.texora_knowledge_catalog_links(source_node_id);
create index if not exists texora_catalog_links_target_idx on public.texora_knowledge_catalog_links(target_node_id);
alter table public.texora_knowledge_catalog_nodes enable row level security;
alter table public.texora_knowledge_catalog_links enable row level security;
revoke all on public.texora_knowledge_catalog_nodes from anon, authenticated;
revoke all on public.texora_knowledge_catalog_links from anon, authenticated;
comment on table public.texora_knowledge_catalog_nodes is 'Educational textile knowledge taxonomy only.';
comment on table public.texora_knowledge_catalog_links is 'Educational textile knowledge relationships only.';
