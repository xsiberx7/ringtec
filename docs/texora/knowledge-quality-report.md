# Stage 652 — Quality report contract

Adds report snapshots linked to a versioned Stage 651 quality assessment and individual findings linked to each report.

Finding categories cover missing sources, weak evidence, stale references, source conflicts, incomplete content, inconsistent claims, and required review. Severity and workflow status are separate. A finding marked resolved must carry a resolution timestamp; other states must not.

Reports retain their assessment reference, version, generation time, summary, workflow state, and optional superseded-report reference. Findings are append-preserving records; report/finding deletion is restricted to protect history.

This schema defines report data contracts only. It does not implement a dashboard, generate findings automatically, or claim that recommendations have been completed. RLS is enabled and direct client privileges are revoked.