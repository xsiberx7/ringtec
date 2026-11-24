# Stage 651 — Knowledge quality rubric

Adds a versioned, explainable five-dimension assessment rubric for educational subjects:

1. Source traceability
2. Evidence support
3. Currency
4. Consistency
5. Completeness

Each dimension is a human-entered ordinal score from 0 to 4. The schema intentionally does not calculate a weighted total or label content as objectively true. Consumers must display rubric version, individual dimensions, status, rationale, and assessment date together.

Statuses are draft, reviewed, approved, and needs_attention. Non-draft assessments require an assessment timestamp. A superseding reference preserves a revision chain instead of overwriting prior assessments.

RLS is enabled and direct client privileges are revoked. This is an assessment record, not an automated scoring engine or live operational system.