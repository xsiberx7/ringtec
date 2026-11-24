# Stage 653 — Quality report read API

Adds `public.texora_quality_report_list`, a stable, read-only SQL API for trusted server-side callers.

Parameters:
- `p_report_status`: optional exact report status.
- `p_finding_severity`: optional severity; report must contain at least one matching finding.
- `p_subject_type` and `p_subject_identifier`: optional subject filters.
- `p_limit`: clamped to 1–50 (default 20).
- `p_offset`: clamped to 0–10,000 (default 0).

The response includes a versioned envelope, report metadata, subject identity, findings ordered by severity, total count, and pagination state. The function is SECURITY INVOKER with a fixed search path. Execute permission is restricted to the Supabase `service_role`; browser roles receive no direct access. The server must authenticate and authorize the requesting user before invoking it and must never expose the service-role key to clients.

This stage provides a read contract only: no write endpoint, dashboard, live deployment, or test execution is claimed.