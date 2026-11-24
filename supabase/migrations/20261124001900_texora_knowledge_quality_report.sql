-- Stage 652: report snapshots and actionable quality findings.
create table if not exists public.texora_knowledge_quality_report (
 id uuid primary key default gen_random_uuid(),
 assessment_id uuid not null references public.texora_knowledge_quality_assessment(id) on delete restrict,
 report_version text not null default '1.0' check(length(trim(report_version)) between 1 and 20),
 report_status text not null default 'draft'
   check(report_status in ('draft','ready_for_review','reviewed','superseded')),
 generated_at timestamptz not null default now(),
 summary text,
 created_at timestamptz not null default now(),
 supersedes_report_id uuid references public.texora_knowledge_quality_report(id) on delete restrict
);
create index if not exists texora_quality_report_assessment_idx
 on public.texora_knowledge_quality_report(assessment_id, generated_at desc);
create index if not exists texora_quality_report_status_idx
 on public.texora_knowledge_quality_report(report_status);

create table if not exists public.texora_knowledge_quality_finding (
 id uuid primary key default gen_random_uuid(),
 report_id uuid not null references public.texora_knowledge_quality_report(id) on delete restrict,
 finding_category text not null
   check(finding_category in ('missing_source','weak_evidence','stale_reference','source_conflict','incomplete_content','inconsistent_claim','review_required')),
 severity text not null default 'info' check(severity in ('info','low','medium','high','critical')),
 finding_status text not null default 'open' check(finding_status in ('open','in_review','resolved','accepted_risk')),
 description text not null check(length(trim(description)) between 1 and 2000),
 recommended_action text check(recommended_action is null or length(recommended_action) <= 2000),
 resolved_at timestamptz,
 created_at timestamptz not null default now(),
 check ((finding_status = 'resolved' and resolved_at is not null) or
        (finding_status <> 'resolved' and resolved_at is null))
);
create index if not exists texora_quality_finding_report_idx
 on public.texora_knowledge_quality_finding(report_id, severity);
create index if not exists texora_quality_finding_status_idx
 on public.texora_knowledge_quality_finding(finding_status, severity);
alter table public.texora_knowledge_quality_report enable row level security;
alter table public.texora_knowledge_quality_finding enable row level security;
revoke all on public.texora_knowledge_quality_report from public, anon, authenticated;
revoke all on public.texora_knowledge_quality_finding from public, anon, authenticated;
