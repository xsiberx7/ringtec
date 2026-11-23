# TEXORA AI — Knowledge Platform Foundation (Stage 588)

## Product objective
Build a textile-sector-wide educational and technical reference knowledge system, not a live factory-management system. Keep the existing navy/blue six-card home screen and navigation as the visual baseline.

## Knowledge domains
The canonical initial taxonomy is `src/data/texora-knowledge-taxonomy.json`. It is a coverage map, not a claim that content for every listed topic already exists.

## Knowledge lifecycle
1. Source capture: public sources, licensed materials, original content and manufacturer documentation where terms permit.
2. Parsing: text/table extraction with document identity and page/section anchors retained.
3. Normalization: language, textile domain, subdomain, content kind, skill level, machine family (when applicable), units and tags.
4. Validation: source rights/terms, technical review state, dates/version, formula tests and duplicate detection.
5. Storage: structured claims and relations in relational storage; source documents in a controlled object store; full-text and semantic retrieval indexes derived from approved content.
6. Retrieval: query intent and scope -> keyword + semantic retrieval -> filter by review/rights/version -> relevance ranking -> context assembly.
7. Answering: answers distinguish sourced facts, assumptions and model explanation; cite source title and location; disclose uncertainty and avoid invented standards/specification values.
8. Feedback: unanswered/weak retrieval questions become an editorial gap queue, not automatic factual updates.
9. Release: content packages are versioned and rollbackable; the app remains usable with local/offline features when cloud access is absent.

## Canonical content record
- `content_id`: stable identifier
- `title`, `body`, `language`
- `domain_id`, `subdomain_ids`, `tags`, `skill_level`
- `content_type`: lesson, glossary, technical reference, formula explanation, test-method overview, simulation, FAQ
- `source_refs[]`: source ID plus page/section/URL and access date
- `review_status`: draft, unreviewed, reviewed, rejected, expired
- `reviewer`, `reviewed_at`, `revision`, `valid_from`, `valid_to`
- `rights_status`: original, licensed, permitted-link/reference, review-required; ingestion must not copy protected text wholesale
- `scope`: educational reference only

## Retrieval chunk record
Each derived chunk retains chunk ID, content ID, sequence, heading path, source anchors, text, language, domain tags, revision, review status, rights status and embedding/index version. Indexes are rebuildable and never become the authoritative source.

## Storage roles
- PostgreSQL: canonical metadata, sources, claims, relations, review/version lifecycle and retrieval telemetry minimized for privacy.
- Object storage: original user-uploaded documents and permitted source files, with access control and retention policy.
- Search: full-text index and optional vector index; hybrid retrieval, with filters and source traceability.
- Local app: core catalogs, formula engine, glossary and user-selected offline learning content; no promise that the entire corpus fits on-device.
- API: authenticated, rate-limited service; secrets never shipped in the app bundle.

## User document analysis
Files are analyzed for the current user request and are not automatically published into the shared corpus. Shared publication requires explicit rights review, technical review and editorial approval. Sensitive or proprietary factory material is not used as shared knowledge.

## Quality gates
- Source traceability for factual answer content.
- Reviewed content is prioritized; unreviewed content is labelled and must not be presented as authoritative.
- Standards are summarized only within permitted rights and always tied to edition/date; no false claims of full standard-text access.
- Formula outputs include unit validation and boundary tests.
- Retrieval regression set spans all domain groups and Turkish/English query variants.
- Unknown or insufficiently supported questions trigger a transparent uncertainty response and editorial gap capture.
- Data protection, access controls, deletion/retention and rate limiting are tested.

## Rollout sequence
1. Taxonomy and record contracts (this stage).
2. Canonical content/source schema and migration tests.
3. Content ingestion/validation pipeline with a small openly sourced pilot set.
4. Hybrid search and source-aware retrieval API.
5. Assistant answer grounding, citations and uncertainty handling.
6. Editorial gap queue and content review tools.
7. Domain-by-domain corpus expansion and retrieval evaluations.
8. Optional offline bundles with size, rights and update checks.

## Non-goals
Live inventory, orders, production, quality, maintenance, personnel or machine control. These topics remain education, examples and theoretical simulations only.
