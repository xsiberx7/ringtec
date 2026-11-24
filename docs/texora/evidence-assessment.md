# Stage 650 — Evidence assessment and source comparison

Introduces two metadata-only contracts:

- `texora_evidence_assessment`: scoped support level and currency status for an existing knowledge/source link, optionally tied to a validation review. Assessment history is append-oriented through a superseding reference.
- `texora_source_comparison`: human-recorded comparison of two distinct source references for one educational subject. Outcomes distinguish support, contradiction, complement, context, and incomparable evidence.

Support levels are qualitative labels, not an automatically calculated truth score. Currency labels are review judgments, not automatic date calculations. A strong assessment does not establish universal correctness; its rationale and scope must be considered.

Source pairs are stored in canonical UUID order to avoid reversed duplicate pairs. Source deletion is restricted while comparisons or assessments reference it. RLS is enabled and direct client privileges are revoked. No external retrieval, automated fact-checking, or factory operational data is added.