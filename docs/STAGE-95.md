# Stage 95 — Catalogue history semantic audit

Add an audit that checks not only record fingerprints but also whether stored comparison and release metadata agree with facts recomputed from the record's previous/current catalogue snapshots. Report indexed semantic mismatches separately. The audit is deterministic, immutable and advisory; FNV-1a remains non-cryptographic and does not authenticate who created a record.
