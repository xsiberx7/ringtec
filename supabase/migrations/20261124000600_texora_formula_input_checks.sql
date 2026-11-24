-- Stage 637: explicit formula input and assumption metadata.
create table if not exists public.texora_formula_specs (
 id uuid primary key default gen_random_uuid(),
 formula_code text not null unique,
 formula_version integer not null default 1,
 description text not null,
 required_inputs jsonb not null,
 optional_inputs jsonb not null default '[]'::jsonb,
 assumptions jsonb not null default '[]'::jsonb,
 result_dimension text not null,
 created_at timestamptz not null default now(),
 created_by uuid,
 check (formula_version > 0),
 check (jsonb_typeof(required_inputs) = 'array'),
 check (jsonb_typeof(optional_inputs) = 'array'),
 check (jsonb_typeof(assumptions) = 'array')
);
create table if not exists public.texora_formula_input_checks (
 id uuid primary key default gen_random_uuid(),
 formula_id uuid not null references public.texora_formula_specs(id) on delete cascade,
 input_snapshot jsonb not null,
 missing_inputs text[] not null default '{}',
 dimension_check text not null check (dimension_check in ('passed','failed','not_checked')),
 validation_state text not null check (validation_state in ('valid','invalid','incomplete','needs_review')),
 issues jsonb not null default '[]'::jsonb,
 created_at timestamptz not null default now(),
 check (jsonb_typeof(issues) = 'array')
);
alter table public.texora_formula_specs enable row level security;
alter table public.texora_formula_input_checks enable row level security;
revoke all on public.texora_formula_specs from anon, authenticated;
revoke all on public.texora_formula_input_checks from anon, authenticated;
comment on table public.texora_formula_specs is 'Educational formula definitions with explicit assumptions and input contracts.';
comment on table public.texora_formula_input_checks is 'Input validation snapshots; not operational control or machine instructions.';
