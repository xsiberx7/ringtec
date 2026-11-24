# Stage 649 — Source validation review

Adds an append-oriented review record for source references and optional subject/source links.

Statuses: unreviewed, pending, verified, needs_revision, rejected, conflicting.
Scopes: bibliographic, relevance, technical_support, currency.

A verified status records that a reviewer marked the stated scope as reviewed; it is not a universal guarantee of correctness or authority. Review history is retained as separate rows; `supersedes_review_id` can point to an earlier review without overwriting it. Reviewer identity is a reference string only, not a personnel-management feature.

RLS is enabled and direct client privileges are revoked. No external source fetching, automatic fact-checking, or operational factory records are introduced.