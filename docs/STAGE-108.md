# Stage 108 — Backup snapshot verification

Added `verifyCalculationCatalogueHistoryBackup(serialized, expectedRecords, expectedChain)`. The verifier independently validates the expected history and imports the candidate archive using the existing bounded, version-aware archive assessment. It compares both records and chain snapshots using the canonical serializer and reports valid matching, valid-but-mismatched, invalid-backup and invalid-expected-history outcomes.

The operation is read-only. A successful comparison does not prove that a backup was durably written, retained, recoverable from external storage or authored by a trusted party. Archive fingerprints remain non-cryptographic corruption checks.
