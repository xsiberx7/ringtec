# Stage 652 contract checklist
- [ ] Each report references a quality assessment.
- [ ] Report version and status are constrained.
- [ ] Report generation timestamp is required.
- [ ] Finding categories, severity and workflow status are constrained.
- [ ] Resolved findings require resolved_at; other statuses do not.
- [ ] Finding descriptions are non-empty and bounded.
- [ ] Report and finding history is protected by restrictive references.
- [ ] RLS enabled and direct public, anon and authenticated privileges revoked.
- [ ] No automatic finding generation or operational factory data added.
