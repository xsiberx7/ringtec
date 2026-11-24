-- Stage 636: unit validation metadata and tolerance declarations.
create table if not exists public.texora_unit_definitions (
 unit_code text primary key,
 dimension_code text not null,
 display_name text not null,
 canonical_factor numeric,
 canonical_offset numeric not null default 0,
 conversion_group text,
 is_affine boolean not null default false,
 created_at timestamptz not null default now(),
 check (length(trim(unit_code)) > 0),
 check (length(trim(dimension_code)) > 0),
 check (canonical_factor is null or canonical_factor <> 0)
);
create table if not exists public.texora_value_validation_rules (
 id uuid primary key default gen_random_uuid(),
 dimension_code text not null,
 rule_name text not null,
 lower_bound numeric,
 upper_bound numeric,
 tolerance_absolute numeric,
 tolerance_relative numeric,
 context jsonb not null default '{}'::jsonb,
 rule_version integer not null default 1,
 created_at timestamptz not null default now(),
 created_by uuid,
 check (lower_bound is null or upper_bound is null or lower_bound <= upper_bound),
 check (tolerance_absolute is null or tolerance_absolute >= 0),
 check (tolerance_relative is null or tolerance_relative >= 0),
 check (tolerance_absolute is not null or tolerance_relative is not null or (lower_bound is not null and upper_bound is not null))
);
alter table public.texora_unit_definitions enable row level security;
alter table public.texora_value_validation_rules enable row level security;
revoke all on public.texora_unit_definitions from anon, authenticated;
revoke all on public.texora_value_validation_rules from anon, authenticated;
comment on table public.texora_unit_definitions is 'Unit metadata for educational calculations; conversions require application validation.';
comment on table public.texora_value_validation_rules is 'Explicit validation limits/tolerances; not machine operating instructions or operational control.';
