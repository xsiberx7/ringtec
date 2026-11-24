-- Stage 644: lightweight catalog search/filter foundations.
create index if not exists texora_catalog_nodes_title_idx on public.texora_knowledge_catalog_nodes using btree (title);
create index if not exists texora_catalog_nodes_code_idx on public.texora_knowledge_catalog_nodes using btree (node_code);
create index if not exists texora_catalog_nodes_type_idx on public.texora_knowledge_catalog_nodes using btree (node_type);
create index if not exists texora_catalog_nodes_tags_gin_idx on public.texora_knowledge_catalog_nodes using gin (tags);
create index if not exists texora_catalog_nodes_parent_type_idx on public.texora_knowledge_catalog_nodes(parent_node_id,node_type);
create index if not exists texora_catalog_links_type_idx on public.texora_knowledge_catalog_links(link_type);
comment on index public.texora_catalog_nodes_title_idx is 'Catalog lookup/filter foundation; application search semantics remain to be implemented.';
