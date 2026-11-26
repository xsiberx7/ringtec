// Validates module ownership and preserves the declared registration order.
const CALCULATION_ID = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;

export function flattenCalculationModules(modules) {
  if (!Array.isArray(modules)) throw new Error("Calculation modules must be an array.");
  const moduleNames = new Set();
  const owners = new Map();
  const definitions = [];

  for (const module of modules) {
    if (!module || typeof module !== "object" || Array.isArray(module)) {
      throw new Error("Each calculation module must be a descriptor object.");
    }
    const { name, definitions: entries } = module;
    if (typeof name !== "string" || !name.trim() || name !== name.trim()) {
      throw new Error("Calculation module names must be nonblank trimmed text.");
    }
    if (moduleNames.has(name)) throw new Error("Duplicate calculation module name: " + name);
    moduleNames.add(name);
    if (!Array.isArray(entries)) throw new Error("Calculation module definitions must be an array: " + name);

    for (const definition of entries) {
      if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
        throw new Error("Invalid calculation definition in module: " + name);
      }
      const id = definition.id;
      if (typeof id !== "string" || !CALCULATION_ID.test(id)) {
        throw new Error("Invalid calculation id in module: " + name);
      }
      const previousOwner = owners.get(id);
      if (previousOwner !== undefined) {
        throw new Error('Duplicate calculation id "' + id + '" in modules "' + previousOwner + '" and "' + name + '".');
      }
      owners.set(id, name);
      definitions.push(definition);
    }
  }
  return Object.freeze(definitions);
}


## Safe module assembly input boundary (Stage 81)
Module assembly now snapshots arrays and reads module descriptors and calculation IDs only through own property descriptors. Accessors are rejected without execution; sparse and decorated arrays, inherited/class instances, unsupported descriptor keys and accessor-backed IDs are rejected before registry registration. This protects the internal composition boundary without changing calculation definitions or formulas.


## Calculation module dependency integrity (Stage 82)
Module descriptors may declare explicit `dependsOn` module names. Assembly validates that every dependency exists, is unique, is not self-referential, and does not participate in a cycle. A dependency must be declared before its dependent, so the existing registration order remains deterministic and is never silently rearranged. Dependency arrays are validated using own data descriptors and reject sparse, decorated or accessor-backed entries. Current modules without declared dependencies retain their existing order; no formula relationships are inferred.


## Immutable module ownership inventory (Stage 83)
The assembly layer exposes a read-only module inventory derived from the same validated assembly pass used for registration. Each module entry reports its stable name, declared dependencies, ordered calculation IDs and count; the top-level snapshot reports module and calculation totals. It intentionally excludes formula bodies, input schemas and executor functions. All inventory levels and arrays are frozen, and invalid ownership/dependency graphs cannot produce an inventory.


## Versioned calculation catalogue comparison (Stage 84)
Module inventories carry schema version 1. The comparison API validates both snapshots and reports added/removed modules, added/removed calculation IDs, ownership moves, changed dependency declarations and relative order changes among modules present in both snapshots. The result is immutable. Malformed counts, duplicate IDs, invalid dependency references and accessor-backed fields are rejected. This is structural catalogue comparison only; it does not claim that formulas or machine assumptions are equivalent.


## Calculation definition history and compatibility review (Stage 85)
The versioned catalogue captures immutable calculation metadata without executor functions. Comparisons report changed metadata fields for retained IDs and classify input-schema/domain/output-unit changes as potentially breaking, formula changes as review-required, and descriptive/source/provenance/version/assumption changes as metadata-only. Catalogue IDs must match module ownership. This is a review aid, not proof of mathematical equivalence or automatic approval.


## Catalogue release review gate (Stage 86)
`evaluateCalculationCatalogueRelease` independently derives aggregate compatibility risk from changed-field records and rejects inconsistent or accessor-backed diff/review objects. Metadata-only changes can pass without review. Formula changes and potentially breaking input/domain/output-unit changes are blocked until an explicit approve/reject decision includes a reviewer and rationale. The returned decision is immutable and evaluated in memory; this API does not persist approvals or authenticate reviewer identity.


## Catalogue history record (Stage 87)
`createCalculationCatalogueHistoryRecord(previousCatalogue,currentCatalogue,review)` creates an immutable, executor-free snapshot record with a structural and metadata diff and release-gate evaluation. Record creation is deterministic for the supplied snapshots and review input; it does not persist to storage or authenticate reviewer identity.


## Catalogue record integrity (Stage 88)
History records include a deterministic canonical-JSON FNV-1a 32-bit fingerprint. `verifyCalculationCatalogueHistoryRecord` recomputes it and reports match/mismatch. This is a corruption/change detection aid, not a cryptographic signature, secure hash, authenticated audit trail or storage guarantee.


## Catalogue history chain (Stage 89)
History record integrity fingerprints can be assembled into an ordered chain. Each link records its index, the prior link fingerprint and the verified history-record fingerprint. Chain verification detects altered links and head mismatches. This is deterministic change detection only; FNV-1a is not cryptographic and the chain is not authenticated or persisted.


## Catalogue chain record binding (Stage 90)
A chain can be checked against the supplied history records, not only its link structure. Record count and each verified record fingerprint must match the corresponding chain link. This is integrity consistency checking, not cryptographic authentication.


### Catalogue history continuity (Stage 91)
`auditCalculationCatalogueHistoryContinuity(records)` verifies each record fingerprint, validates its previous/current catalogue snapshots, and checks that adjacent records form an exact catalogue transition. It returns a frozen report with indexed issues. The underlying FNV-1a fingerprints remain non-cryptographic and do not authenticate authorship or provide persistence.


### Unified catalogue history audit (Stage 92)
`auditCalculationCatalogueHistory(records, chain)` combines chain verification, record-to-link fingerprint binding and adjacent catalogue transition continuity. The immutable report exposes separate validity flags, checked transition count, head fingerprint when the chain is valid, and scoped issue details. It remains non-cryptographic in-memory integrity checking, not authenticated or persistent audit storage.


### Catalogue history change summary (Stage 93)
`summarizeCalculationCatalogueHistory(records)` verifies each record fingerprint, recomputes the catalogue diff from previous/current metadata snapshots, and returns immutable per-record summaries plus aggregate counts. It does not trust stored comparison fields for the summary and does not modify formulas or release decisions.


### Compatibility risk history analysis (Stage 94)
`analyzeCalculationCatalogueCompatibilityHistory(records)` verifies each history fingerprint, recomputes catalogue diffs from metadata snapshots, and emits an immutable risk timeline with escalation/de-escalation flags, consecutive review periods and release review outcomes. It is advisory only and does not authorize releases.


### Catalogue history semantic audit (Stage 95)
`auditCalculationCatalogueHistorySemantics(records)` verifies record fingerprints, recomputes catalogue diffs and re-evaluates release review metadata from the recorded decision. It distinguishes comparison-semantic and release-semantic mismatches. This remains a non-cryptographic, in-memory integrity audit and does not authenticate authorship.


### Integrated catalogue history integrity report (Stage 96)
`auditCalculationCatalogueHistoryIntegrity(records, chain)` combines chain integrity/record binding, catalogue transition continuity and semantic recomputation of stored comparison/release data. It exposes independent validity flags and categorized indexed issues. It remains non-cryptographic and in-memory.


### Defensive catalogue history audit (Stage 97)
`auditCalculationCatalogueHistoryDefensively(records, chain)` is the untrusted-input boundary for the integrated audit. It catches malformed collection/chain input, reports categorized immutable findings and does not invoke accessor-backed array entries. Strict lower-level audit APIs remain available.


### Bounded catalogue history audit workload (Stage 98)
The defensive audit rejects histories above 10,000 entries before copying the collection or invoking downstream checks. This bounds per-call audit work and avoids allocating a snapshot for oversized input; callers should audit long-lived archives in explicitly managed segments.


### Segmented catalogue history audit (Stage 99)
`auditCalculationCatalogueHistorySegments(segments)` validates each segment's records against its own chain using the defensive audit boundary, then compares the last current catalogue of each non-empty segment with the next segment's first previous catalogue. It caps archives at 1,000 segments and 10,000 records in total. Segment chains remain independently scoped; the aggregate report does not claim a single authenticated chain or persistent storage.


### Ordered segmented history assembly (Stage 100)
`assembleCalculationCatalogueHistorySegments(segments)` accepts segments with `segmentIndex`, `totalSegments`, `records`, and `chain`. It sorts by the explicit zero-based index, checks metadata consistency, detects duplicate and missing indexes, validates each segment's independent chain and semantic history, and checks cross-segment catalogue continuity. The merged frozen record sequence is exposed only if every check succeeds. This is an in-memory assembly contract, not cryptographic authentication or durable storage.


### Assembled catalogue history review (Stage 101)
`reviewAssembledCalculationCatalogueHistorySegments(segments)` composes ordered segment assembly with the existing immutable change summary and compatibility-risk timeline. Derived summaries are produced only when every segment's independent integrity/semantic audit, segment index check and cross-segment continuity check succeeds. Invalid assembly returns categorized findings and no partial summaries. Segment chains remain independent; the report does not imply one global authenticated chain, cryptographic integrity or durable audit storage.


### Segment contribution review (Stage 102)
The assembled review now exposes `segmentReviews` in deterministic segment order. Each immutable entry reports its segment index, half-open range in the flattened record sequence, record count, local change summary and local compatibility timeline. Empty but valid segments remain visible with zero-length ranges and empty metrics. These segment-local views are derived only after complete assembly validation; they do not merge independently scoped chains into a global authenticated chain.


### Segment/global review reconciliation (Stage 103)
`auditCalculationCatalogueHistorySegmentReviewConsistency(report)` verifies contiguous half-open segment ranges, per-segment record/detail counts, aggregate catalogue-change totals, additive compatibility outcome totals and peak severity against the assembled review. Cross-segment escalation/de-escalation transitions remain global timeline properties and are deliberately excluded from additive segment totals. The assembled review exposes an immutable consistency result and withholds global summary/timeline output if reconciliation fails.


### Catalogue history archive round-trip (Stage 104)
`exportCalculationCatalogueHistoryArchive(records, chain)` exports only history that passes the defensive chain, continuity and semantic audit. `importCalculationCatalogueHistoryArchive(serialized)` applies an 8 MiB serialized-size limit, parses JSON without executing code, verifies the canonical archive-envelope fingerprint, reruns the complete history audit and returns deeply frozen records and chain snapshots. The FNV-1a 32-bit fingerprint detects accidental changes but is not cryptographic authentication or a digital signature; archives are not proof of trusted authorship.


### Version-aware archive assessment (Stage 105)
`assessCalculationCatalogueHistoryArchive(serialized)` returns a frozen, non-throwing assessment with compatibility state, source/target schema versions, validation phase, stable issue codes and the imported archive only on success. Version 1 is the only supported schema. Older and newer versions are explicitly rejected until a documented source schema and deterministic, tested migration are available; no implicit migration is performed.


### Archive restore preflight and backup gate (Stage 106)
`planCalculationCatalogueHistoryArchiveRestore(serialized, currentRecords, currentChain)` independently validates the incoming archive and current history. It returns a frozen, non-mutating preflight plan and proposes snapshot replacement only when both sides pass. A separate backup is marked required when current history contains records. The function does not create that backup or perform a restore; callers must complete the backup and obtain any needed confirmation before a destructive write.


### Archive set comparison and restore preflight traceability (Stage 107)
`analyzeCalculationCatalogueHistoryArchiveSet(serializedArchives)` validates up to 1,000 archives independently and groups duplicate verified fingerprints; invalid archives never participate in duplicate groups. `createCalculationCatalogueHistoryRestorePreflightReceipt(plan, operationId)` produces an immutable, caller-identified event record for the preflight decision, including archive fingerprint and record counts. The receipt explicitly records `restoreApplied:false`; it is not proof that backup or restore execution occurred. The FNV-1a fingerprint remains a corruption-detection aid, not authentication. This module does not persist audit receipts.


### Backup snapshot verification (Stage 108)
`verifyCalculationCatalogueHistoryBackup(serialized, expectedRecords, expectedChain)` validates the expected current history and imports the candidate archive through the version-aware assessment path. It reports whether both the record sequence and chain snapshot match exactly, distinguishing invalid input from a valid but mismatched backup. The check is non-mutating and does not attest durable storage, retention, availability or trusted authorship.


### Backup schedule and freshness audit (Stage 109)
`auditCalculationCatalogueHistoryBackupSchedule(backups, referenceTime, maxAgeMs)` audits up to 1,000 timestamped archive entries. Each archive is independently checked through the bounded version-aware importer; the report classifies valid snapshots as fresh or stale against caller-supplied time policy, rejects future timestamps and exposes aggregate counts. This is a read-only assessment, not a scheduler, persistent backup inventory or durability guarantee.


### Backup history continuity comparison (Stage 110)
`compareCalculationCatalogueHistoryBackupSeries(backups)` independently validates a bounded set of timestamped archive snapshots, orders valid snapshots by capture time with stable source-index tie-breaking, and compares adjacent record sequences. It distinguishes unchanged snapshots, append-only extensions, shorter prefixes, divergent histories and equal-timestamp ambiguity. Invalid entries are isolated and surfaced; comparisons disclose invalid entries skipped between source indexes. A shorter prefix or divergence is an observation, not proof of record loss: intentional resets, branch changes or archive-selection mistakes require external context. This remains a read-only comparison and does not authenticate or persist archives.

### Backup recovery candidate assessment (Stage 111)
`assessCalculationCatalogueHistoryBackupRecovery(backups, referenceTime, maxAgeMs)` composes the Stage 109 schedule audit and Stage 110 archive-series comparison. It identifies a unique newest fresh valid archive as a candidate for manual review only. Invalid series, stale-only collections, ambiguous newest timestamps and candidate-adjacent shorter-prefix/divergence/equal-time comparisons require manual review and block the reviewable state. The assessment is immutable and read-only; it does not restore data, verify durable storage or authenticate archive authorship.


### Unified backup and recovery audit report (Stage 112)
`createCalculationCatalogueHistoryBackupAuditReport(backups, referenceTime, maxAgeMs)` takes one defensive snapshot of the caller's timestamped backup descriptors, then composes the existing freshness, continuity, recovery-candidate and archive-set audits from that stable snapshot. Its immutable summary includes freshness/validity totals, duplicate archive count and continuity relation totals; detailed component reports remain available for traceability. Serialized archive payloads are never returned. Unsafe arrays and collections above 1,000 entries are rejected. The report is read-only: it never restores or writes data. Fingerprints are corruption checks rather than authentication, and freshness or structural continuity cannot establish durable storage, trusted authorship or completeness.


### Backup audit report trend comparison (Stage 113)
`compareCalculationCatalogueHistoryBackupAuditReports(reports)` accepts up to 1,000 ordered Stage 112 audit reports and validates a strict summary-only projection. It preserves caller order, requires nondecreasing reference timestamps, and reports adjacent unchanged/changed states, changed summary fields, added/resolved issue codes and explicit freshness-policy changes. Unsafe property accessors and unsupported report shapes are rejected without invoking getters. The comparison is a trend view over supplied report summaries only: it does not re-open archive payloads, establish report authenticity or retention, and never restores or writes data.


### Backup audit report integrity chain (Stage 114)
`createCalculationCatalogueHistoryBackupAuditReportChain(reports)` creates an ordered chain over strict summary-only projections of Stage 112 reports. Each immutable link binds the report index, previous link fingerprint, current report fingerprint and reference time. `verifyCalculationCatalogueHistoryBackupAuditReportChain(chain, reports)` checks link integrity, ordering, head fingerprint and exact report-series correspondence. Both APIs are bounded to 1,000 reports and reject unsafe property accessors. The existing FNV-1a 32-bit canonical-JSON fingerprint is non-cryptographic: this chain is a structural integrity check, not authentication, a cryptographic signature or proof against deliberate forgery. It stores no archive payloads and never restores or persists data.


### Backup audit report-chain archive and restore preflight (Stage 115)
`exportCalculationCatalogueHistoryBackupAuditReportChainArchive(chain, reports)` serializes a bounded, versioned archive containing only validated report-summary projections and the Stage 114 integrity chain. `importCalculationCatalogueHistoryBackupAuditReportChainArchive(serialized)` enforces a 1 MiB limit, rejects unsupported schema versions, checks the envelope fingerprint and verifies every summary-to-link binding before returning frozen data. `planCalculationCatalogueHistoryBackupAuditReportChainRestore(serialized, currentChain, currentReports)` is a read-only preflight: it validates both incoming and current chains and marks a separate backup required when current history is non-empty. It never performs persistence or restoration. FNV-1a remains non-cryptographic and does not authenticate authorship.


### Restore preflight decision receipt (Stage 116)
`createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(plan, operationId, reviewedAt)` accepts only a valid Stage 115 non-mutating replacement plan and creates a frozen receipt bound to the caller's operation ID, review time, incoming/current chain heads, report counts and backup requirement. `verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(receipt)` recomputes the FNV-1a 32-bit canonical-JSON fingerprint and checks the explicit `restoreApplied:false` invariant. This receipt documents a preflight decision only; it does not prove that a backup was taken, a restore was authorized or a write happened. The fingerprint is non-cryptographic and does not authenticate the caller.


### Restore preflight receipt history chain (Stage 117)
`createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(receipts)` creates an immutable, ordered chain over verified Stage 116 receipts. Each link binds its index, previous link fingerprint, exact receipt fingerprint, operation ID and review timestamp. `verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(history, receipts)` verifies chain continuity and exact receipt correspondence. Both APIs cap history at 1,000 entries, reject unsafe accessors, duplicate operation IDs and decreasing review times, and support an empty genesis chain. FNV-1a is non-cryptographic: this is an in-memory consistency signal, not reviewer authentication, durable persistence or restore execution.


### Restore preflight receipt history archive (Stage 118)
`exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(history, receipts)` exports a verified Stage 117 chain together with its compact Stage 116 receipts. `importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized)` enforces a 1 MiB limit, validates the versioned envelope fingerprint, verifies each receipt and the complete ordered chain, and returns deeply frozen data. This is a portable JSON archive, not durable persistence, reviewer authentication, a cryptographic signature or restore execution.


### Receipt-history archive restore preflight (Stage 119)
`planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized, currentHistory, currentReceipts)` validates the incoming Stage 118 archive and the current Stage 117 chain against its supplied receipts independently. Its immutable plan exposes both counts and head fingerprints and requires a separate backup before replacing non-empty current history. Invalid input blocks replacement and every result explicitly retains `restoreApplied:false`. The function never creates a backup, persists data, authorizes restoration or performs a write.


## Stage 120 — Receipt-history archive preflight decision receipt
The Stage 119 replacement plan can now be captured as an immutable, caller-identified receipt. The receipt binds both history heads, incoming/current receipt counts, the backup gate, operation ID, review time and `restoreApplied:false`. Its verifier detects field edits and enforces the relationship between current receipt count, backup requirement and decision. This is review evidence only; it does not create a backup, authenticate a reviewer, authorize replacement or write storage. The FNV-1a fingerprint is non-cryptographic.


## Stage 121 — Receipt-history archive preflight decision receipt chain
Stage 120 decision receipts can now be assembled into an immutable, bounded chain. Every link binds the prior fingerprint, the exact receipt fingerprint, operation ID, review timestamp and sequence index. Verification revalidates each decision receipt and rejects altered, reordered, omitted, duplicated or time-reversed entries. The 1,000-entry cap bounds processing; an empty genesis chain is valid. This is integrity/traceability evidence only, not authentication, authorization or restore execution; FNV-1a remains non-cryptographic.


### Receipt-history archive preflight decision receipt chain (Stage 121)
`createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(receipts)` creates an ordered chain over Stage 120 decision receipts. Its verifier checks each receipt, link fingerprint, exact sequence binding, unique operation IDs and nondecreasing review times. The chain is capped at 1,000 entries and supports an empty genesis. FNV-1a is non-cryptographic; no persistence, reviewer authentication or restore execution is provided.


## Stage 122 — Decision receipt history archive
The Stage 121 archive-plan decision receipt chain now has a versioned JSON export/import format. Export verifies the exact receipt sequence before serialization; import checks the 1 MiB limit, envelope fingerprint, supported schema, each decision receipt and chain continuity, then returns frozen data. The archive is not persisted or applied automatically and provides no authentication or restore authorization. FNV-1a is non-cryptographic.


### Decision receipt history archive restore preflight (Stage 123)
`planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(serialized,currentHistory,currentReceipts)` imports and validates the incoming Stage 122 archive, independently verifies the current Stage 121 chain, and returns a frozen read-only replacement plan. It binds receipt counts and chain heads and marks a separate backup as required when the current history is non-empty. Invalid input blocks replacement. The plan never creates backups, authorizes a reviewer, writes storage or executes restoration; `restoreApplied:false` is explicit in every result.


## Formula coverage audit and traveller-speed terminology correction (26 November 2026)
The canonical Rieter RING calculation engine currently registers 78 definitions. This is an implemented core, not a claim of exhaustive production coverage. Remaining source-gated areas include package build/winding geometry, drafting-zone distribution and model-specific limits; measurement-dependent areas include production-loss decomposition, quality statistics, balloon and traveller behavior. Actual traveller speed cannot be derived by multiplying ring circumference by spindle RPM: the latter is only a reference peripheral speed. The existing `ring.traveller.speed` ID remains for compatibility, but its public label and formula now state that it is a reference value, not actual traveller speed. No unverified Rieter setting or physical value is inferred.
