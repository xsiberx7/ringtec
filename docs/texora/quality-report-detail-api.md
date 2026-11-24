# Stage 654 — Quality report detail API

Adds `public.texora_quality_report_detail(p_report_id uuid)` for a single report.

The versioned response includes:
- report metadata and supersession reference;
- linked subject type and identifier;
- the five rubric scores, rubric version, assessment status and rationale;
- finding counts grouped by workflow status and critical severity;
- all findings ordered critical-to-info, then newest first.

An unknown report identifier returns `found: false` with a null report. The function is read-only, STABLE, SECURITY INVOKER, and fixes its search path to `pg_catalog`. Execution is revoked from public, anon and authenticated, and granted only to `service_role`. The calling server remains responsible for authentication, authorization, and protecting service credentials. No finding mutation or user-facing Android screen is introduced in this stage.