# Stage 648 — Knowledge/source linkage

The linkage table associates an educational subject with a source-reference metadata row from Stage 647.

- Subject identity is represented by a bounded `subject_type` and `subject_identifier`; no unverified foreign key to a domain table is assumed.
- A source may be primary, supporting, contextual, or contrasting.
- Optional locator overrides and relationship notes capture where/how a source supports the subject.
- Duplicate links for the same source, subject, and role are rejected.
- Source deletion is restricted while links exist.
- RLS is enabled and direct client privileges are revoked.

This is a metadata relationship only. It does not assert that a source is authoritative or that the linked claim has been independently validated.