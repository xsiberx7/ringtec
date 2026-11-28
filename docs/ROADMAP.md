# RINGTEX roadmap — Rieter RING only

1. Enforce the exclusive Rieter RING ring-yarn product boundary.
2. Consolidate units, validation, formula execution, registry and result trace into one shared engine.
3. Complete yarn count and ring twist conversions with named conventions.
4. Build versioned Rieter RING model/configuration and source-review data.
5. Complete Rieter RING drafting, spindle, delivery, twist, ring/traveller and package calculations using model-specific sources.
6. Complete theoretical production, explicitly entered efficiency scenarios, shift/day output and cop mass/count.
7. Complete Lycra/elastane core-yarn calculations only for verified Rieter RING core-yarn configurations.
8. Add bounded production-capacity calculations using explicit inputs and verified machine data.
9. Add reviewed Rieter RING technical-reference ingestion (PDF/OCR candidates + human confirmation).
10. Add reverse solving and optimization only for validated formulas and explicit Rieter RING constraints.
11. Complete mobile UI, offline behavior, automated tests and Android packaging.

Release gates: Rieter RING-only scope, formula authority, exact units, explicit Lycra draft convention, source traceability, deterministic tests, no guessed machine constants and no unrelated textile modules.


## Stage 137 — drafting calculation trace and local history
## Stage 138 — target production calculation trace and local history
## Stage 139 — shared calculation trace presentation
## Stage 140 — category-isolated local calculation history

Extend the shared local history API with exact-ID and prefix filters for reading and clearing entries. Scope count conversion, twist, drafting (forward and reverse), and theoretical target production screens to their own workflow categories. A screen's clear-history action must preserve all unrelated categories. Add storage-level and screen-integration tests for category isolation while retaining the bounded 30-entry store and the existing all-history clear API for explicit internal use.




Create one shared UI renderer for canonical Formula Engine trace records. Standardize calculation ID, formula, version, output unit, exact inputs, source attribution and assumptions across yarn-count conversion, twist, forward/reverse drafting and theoretical target-production screens. Escape all metadata before HTML rendering, add accessible labels, test malformed metadata and verify offline precaching. Keep formula execution in the existing engine and do not alter calculation semantics.




Extend the theoretical pre-run target production planner with immutable trace metadata for yarn-count conversion and every canonical target-plan formula. Show calculation ID, formula, version, inputs, unit, source and assumptions. Save the explicit user-entered scenario values and required-team result in the bounded device-local history, with a clear-history control. Preserve the existing canonical formulas and keep the feature strictly theoretical; do not add machine defaults, operating recommendations or live production management.



Add immutable trace output to the forward three-roller drafting workflow and reverse target-draft RPM workflow. Surface each canonical formula, version, inputs, unit, source and assumptions. Store each workflow result with its explicit user-entered values in the existing bounded device-local history, with a clear-history control. Validate positive inputs and reject an impossible break-draft target that is not below total draft. Do not add machine defaults or operating recommendations.


## Stage 136 — twist calculation trace and local history
Extend the büküm screen with immutable canonical-engine traces for TPM→TPI, metric and English twist coefficients, and theoretical delivery speed. Show formula, version, inputs, unit, source and assumptions for each step. Save the metric coefficient with explicit tex/TPM/RPM inputs in the existing bounded device-local calculation history; allow the user to clear that history. Preserve the existing formulas and conventions; do not infer machine settings.


## Stage 13 — shared engine hardening
Add an immutable orchestration facade over the existing registry, strict input schemas, safe result traces and atomic module registration. Preserve existing APIs while future modules adopt the facade.

## Stage 14 — calculation definition integrity
Deep-clone and freeze registered input schemas and nested enum metadata; add mutation-resistance regression tests and audit legacy helper usage.

## Stage 15 — canonical engine integration
Register typed roving and core-yarn calculation definitions together in the canonical Rieter RING engine factory, with parity tests against existing helper functions.

## Stage 16 — reverse calculations
Add typed definitions for reverse production and mass calculations to the canonical Rieter RING engine, preserving helper parity and explicitly separating mathematical solutions from machine feasibility.

## Stage 18 — remove energy calculations
Remove power/energy calculation helpers and registry definitions from the RINGTEX scope. Preserve yarn production, production capacity and utilization scenarios as textile production calculations. Regression tests verify the remaining calculation inventory.


## Stage 19 — ring skill calculation integration
Expose existing count conversion, twist conversion and cop mass helpers through typed definitions in the canonical Rieter RING engine. Keep array-based draft multiplication outside the engine until immutable array input validation is explicitly designed.


## Stage 20 — Roving bobbin length, depletion and machine consumption
Add typed calculations to the canonical Rieter RING engine for roving bobbin length from net package mass and tex, roving feed speed, full/part-used bobbin runtime, and total roving consumption using explicit installed and active spindle counts. Estimates are theoretical continuous-running values; stops, breaks, waste and machine-specific limits are not inferred.


## Stage 21 — roving bobbin runtime interface
Connect the Stage 20 bobbin length, depletion and aggregate consumption definitions to a responsive Turkish browser interface. Support full and partially used bobbins, explicit count units, spindle count and active spindle count; show theoretical continuous-running runtime and machine roving kg/h. Keep the interface on the canonical engine and preserve the no-energy scope.


## Stage 22 — elastane/Lycra bobbin and stock yield calculators
Add typed elastane linear-density conversion, final elastane percentage and theoretical yarn-yield-from-mass calculations to the existing canonical Rieter RING engine. Provide separate bobbin (gross mass minus tare, bobbin count) and depot-stock (net kg) interfaces. Both use the same explicit yarn count and elastane draft inputs, support denier/dtex/tex and Turkish decimal commas, and expose optional elastane loss as a scenario. No stock ledger is created. The result is a theoretical mass balance, not a measured production promise. Machine compatibility and draft values must be verified for the exact Rieter RING model and core-yarn feed configuration before operational use.


## Stage 23 — variable elastane inputs
Remove fixed example values from the elastane yield interface. Make elastane linear density, count system, yarn count, direct draft ratio or delivery/feed speed pair, bobbin gross/tare/count, depot mass and loss scenario user-editable. Calculate draft from speeds through the existing canonical engine definition. Keep machine-specific values explicit and never infer settings from a model name.


## Stage 24 — half-cop completion mass calculator
Add one focused Rieter RING calculation for the additional yarn mass required to bring the half-cops on the entered active spindle count up to a target full-cop net mass. Keep spindle count and both net cop weights editable, route calculation through the canonical engine, and state the one-half-cop-per-active-spindle/equal-current-mass assumption. No runtime or energy estimate is included.


## Stage 25 — pre-run target production and team planning
Add a canonical-engine planning calculation for target net yarn mass before machine start. Inputs include total and active spindle counts, yarn count, spindle RPM, twist TPM, net full-cop mass, target/current net kg, efficiency scenario and separate waste scenario. Calculate delivery speed, theoretical and scenario output rates, saleable kg per complete team, required whole teams, surplus and estimated runtime. Keep model-specific technical limits unguessed and document that efficiency and waste must not double-count the same losses.

## Stage 26 — drafting and roller kinematics
Add typed calculations and a Turkish interface for linear-density draft, reverse input tex, roller circumferential speed and front/back roller-speed draft. All diameters and rpm values are user-entered. Do not infer Rieter model-specific drafting-zone settings, break draft, roller spacing, apron geometry or operating limits. Compare roller-derived and linear-density draft numerically without diagnosing faults or recommending settings.

## Stage 27 — twist coefficient and twist calculator
Expose the existing metric and English twist-coefficient helper through the canonical engine. Add a Turkish UI for explicit yarn tex, TPM and spindle rpm inputs; display TPI, both coefficient conventions and theoretical delivery speed. Keep convention notes visible and do not present coefficients as machine settings or strength predictions.

## Stage 28 — measured quality indicators
Add scalar, measurement-based calculations for signed yarn count deviation, measured twist deviation, CV% from entered mean and standard deviation, and end-break rate per 1000 active-spindle-hours. Add a Turkish calculator screen. Do not infer quality from machine settings, create quality records or predict strength, hairiness, elongation or imperfections.

## Stage 29 — ring geometry and spindle kinematics
Add user-entered ring diameter and spindle RPM calculations for ring circumference, spindle frequency, angular velocity and ideal reference peripheral speed. Clearly distinguish the reference speed from actual traveller speed; no traveller slip, balloon behaviour or Rieter-specific operating limit is inferred.


## Stage 30 — measured ring cop geometry
Add canonical-engine calculations and a Turkish UI for ideal annular-cylinder envelope volume, estimated capacity from an explicitly entered apparent packed-yarn bulk density, and measured net-mass fill percentage. Keep package build, winding length, traverse, winding angle and package-diameter evolution source-gated until applicable Rieter documentation is verified.


## Stage 31 — measured quality range indicators
Add minimum-to-maximum measurement range and mean-relative range percentage to the existing quality measurement module and Turkish screen. Require same-series, same-unit min/max/mean inputs; validate ordering and mean bounds. Keep range metrics distinct from standard deviation and CV%; do not add machine-derived quality predictions or quality records.


## Stage 32 — cop net mass and yarn length
Add four typed calculations to the canonical engine: net yarn length from net mass and tex; net mass from length and tex; compare lengths at equal net mass for two tex values; compare masses at equal length for two tex values. Provide a Turkish UI with separate input forms. Explicitly require net yarn mass (gross cop mass minus tube tare), use tex as g/1000 m, and avoid any winding or machine-performance inference.


## Stage 33 — cop target mass planner
Add canonical calculations for required whole-cop count from target net kg and net grams per cop, plus planned net kg from whole-cop count. Reuse the existing gross-minus-cardboard-tare calculation; do not duplicate it. Provide a Turkish UI with user-entered gross cop mass, tube tare and target net kg. Round required cop count upward and disclose the surplus. No production-time, waste or machine-output prediction.


## Stage 34 — compare cop net weights against a common target
Extend the Stage 33 cop target screen with two user-entered gross cop weights and tube tares. Reuse canonical gross-minus-tare, required-count and planned-net-mass calculations; register one scalar comparison definition for the A-minus-B required cop count difference. Show both scenarios and their rounding surplus. No package tracking, stock, production records or machine-specific assumptions.


## Stage 35 — Turkish interface and explicit machine inputs
Audit the visible application interface for Turkish language consistency and remove preset spindle-count values from the roving runtime, half-cop completion and pre-run target production screens. Require users to enter the applicable total/active spindle counts for each calculation. Keep technical units and standard abbreviations (tex, Nm, TPM, RPM) unchanged. Add regression tests for the Turkish document language, absence of hard-coded spindle defaults in those screens, and rejection of missing spindle-count inputs. No calculation definition or machine constant is added.


## Stage 36 — activate count conversion and production navigation
Add a Turkish yarn-count conversion screen for Ne, Nm, tex and dtex using the existing canonical conversion definitions. Connect the existing count conversion navigation item to this screen and connect the production navigation item to the existing target production planner. Add tests for conversion directions, decimal-comma inputs, invalid values and navigation routing. Do not add duplicate formulas or new machine assumptions.


## Stage 37 — mobile and input validation audit
Reusable Turkish validation helpers for installed/active spindle counts and percentage scenario bounds. Applied to target planning and roving runtime calculations. Prevent target plan submission when required native form inputs are invalid, and reject missing/non-finite quality measurement values. Improve mobile navigation and touch-target minimum sizing. Add regression tests for validator behavior.


## Stage 38 — quality measurement input audit
Centralized input validation for quality indicator calculations: positive target/measured yarn count and twist, positive mean and running time, nonnegative standard deviation and break count, integer spindle and break counts, and ordered measurement bounds. Integrate validation before canonical engine calls and add regression tests. No formula or operational data additions.

## Stage 39 — canonical calculation inventory audit
Add regression coverage over the canonical Rieter RING calculation engine inventory: minimum retained breadth, unique calculation identifiers, ring-spinning domain, mandatory metadata and input schema shape, registry/list consistency, and explicit exclusion of energy/electricity/power identifiers. No calculation formula or machine assumption changes.


## Stage 40 — source and assumption provenance audit
Add regression checks that every canonical calculation explicitly exposes a source field (a null value remains permitted and signals no source attribution) and an assumptions array. Reject blank source text or blank assumption entries. This audit improves metadata transparency without inventing references, changing formulas, or asserting machine-source verification.


## Stage 41 — calculation result trace audit
Verify deterministic calculation results preserve calculation ID, domain, output unit, formula, version, source attribution (including null), assumptions and exact entered inputs. Confirm returned trace objects and nested inputs/assumptions are immutable. No formulas, machine settings or source claims are added.


## Stage 42 — canonical input schema integrity audit
Add regression coverage for supported input types, boolean required/integer flags, finite numeric bounds, ordered ranges, non-empty unique enum values, rejection of unknown inputs and enforcement of required inputs. Do not invent per-input units or machine constraints; add no formulas or defaults.


## Stage 43 — yarn count unit conversion audit
Add regression coverage for the declared Nm, Ne, Tex and dTex units, conversion round-trip consistency, unsupported unit rejection, and invalid/non-positive input rejection. Preserve existing conversion definitions; do not add undocumented units or machine assumptions.


## Stage 44 — numeric rounding and precision audit
Add regression coverage for the existing result-rounding precision contract, including supported decimal-place boundaries and invalid precision inputs. Guard the rounded output against floating-point overflow so a finite input cannot silently produce a non-finite displayed result. Preserve the existing rounding method and all calculation formulas; do not introduce textile assumptions or machine constants.


## Stage 45 — yarn count conversion numeric boundary audit
Guard the existing Nm, Ne, Tex and dTex conversion outputs against floating-point overflow and underflow to zero. Add regression tests for extreme finite inputs while preserving established conversion constants, ordinary conversion results and the declared unit list. No new units, formulas or machine assumptions.


## Stage 46 — checked ratio numeric boundary audit
Guard the shared checked-ratio helper against floating-point overflow and non-zero underflow to zero. Preserve exact zero numerators and valid signed ratios when explicitly permitted by caller bounds. Add regression tests for extreme finite operands and ordinary signed ratios; no textile formulas, units or machine assumptions are added.


## Stage 47 — strict numeric input syntax audit
Restrict shared numeric text parsing to explicit decimal notation with optional sign, decimal comma or point, and exponent. Reject implicit JavaScript coercions such as hexadecimal, binary, booleans, arrays, objects and ambiguous multiple separators. Preserve numeric primitives, Turkish decimal commas and standard decimal inputs; add regression coverage without changing calculation formulas or defaults.


## Stage 48 — calculation input object integrity audit
Require calculation input containers to be plain objects (or null-prototype records), reject symbol, unknown, non-enumerable and accessor properties, and validate only own data properties. Snapshot validated values before calculation execution. Add regression tests for inherited values, special property descriptors and caller mutation. Preserve existing calculation definitions, formulas, units and user-entered values.


## Stage 49 — calculation registration metadata validation
Validate nonblank text for calculation identifiers, labels, output units, formula descriptions and versions; require source attribution to be null or nonblank text and assumptions to be an array of nonblank text. Preserve null source as an honest unverified state and preserve empty assumptions where applicable. Add registry-level regression tests; do not invent references, alter formulas, units, machine data or defaults.


## Stage 50 — calculation input schema boundary audit
Harden the shared calculation engine's registration-time schema validation: require object entries, boolean required/integer flags, finite ordered numeric bounds, numeric-only bounds and integer flags, and non-empty unique primitive enums consistent with declared input types. Add regression tests for invalid and valid schemas. Preserve existing calculation definitions, formulas, units, defaults and user-entered values.


## Stage 51 — calculation schema descriptor integrity audit
Require each calculation input schema entry to be a plain object or null-prototype record containing only supported own enumerable data properties. Reject symbol keys, unknown properties, hidden fields, accessors and class instances before reading schema values. Add regression tests proving getters are not executed. Preserve all existing canonical input schemas, formulas, units, defaults and user-entered values.


## Stage 52 — shared registry schema validation parity
Move calculation input schema validation into the canonical registry registration boundary so direct registry callers cannot bypass the same checks enforced by the calculation engine. Keep one shared validator for supported properties, descriptor safety, types, flags, numeric bounds, enum integrity and duplicate input names. Add direct-registry regression tests; preserve calculation formulas, units, defaults and existing canonical schemas.


## Stage 53 — shared registry execution validation parity
Move calculation input runtime validation to the canonical registry execution boundary. Ensure direct registry execution enforces the same plain-object, own data-property, unknown-input, required-field, type, finite-number, integer, range and enum checks as the engine facade. Pass only a validated immutable snapshot to calculation code and add direct-registry regression tests. Preserve formulas, units, defaults and calculation outputs for valid inputs.


## Stage 54 — validated engine inspection boundary
Keep raw calculation executor functions private to the canonical registry execution path. The engine metadata inspection API returns a frozen definition view without exposing the underlying `calculate` callback, while inventory snapshots remain detached from registry state. Add regression tests proving metadata inspection cannot bypass runtime input validation or mutate the canonical inventory. Preserve all ring-yarn formulas, units, source metadata and machine assumptions.
\n\n## Stage 59 — calculation identity consistency audit\nAdd regression coverage proving the immutable identity descriptor is internally consistent with the result trace fields and resistant to mutation. No formula, machine setting or operational workflow is added.\n

## Stage 60 — engine facade output boundary audit
Add facade-level tests for rejected non-finite and non-numeric outputs and propagated calculation exceptions, plus preservation of legitimate finite zero and signed values. No formulas or output conventions change.


## Stage 61 — facade result trace consistency audit
Verify the public calculation engine facade preserves identity-to-result field consistency, null source attribution, immutable provenance snapshots and frozen nested trace collections. No calculation formula, unit, machine setting or operational data is changed.


## Stage 62 — facade registration descriptor safety
Restrict engine construction to the supported ring-spinning domain and remove the facade's pre-validation read of the definition domain. Delegate metadata inspection to the registry's descriptor-safe boundary; test that domain accessors are rejected without execution and that failed batch registration remains atomic. No formulas, units, machine settings or operational data are changed.


## Stage 63 — immutable facade inventory snapshots
Freeze each detached calculation inventory array and its metadata records at the public engine boundary. Verify nested schema/provenance immutability, executor omission, caller mutation rejection and fresh snapshot identity across calls. No formulas, units, machine settings or operational data are changed.


## Stage 64 — atomic batch input snapshot boundary
Harden registerMany by validating and snapshotting the batch array through own property descriptors before registration. Reject sparse arrays, accessors and non-index properties without executing getters; preserve atomic rollback and ensure later caller array mutation cannot alter the submitted batch.


## Stage 65 — registration return boundary
Ensure register and registerMany return frozen public metadata projections rather than internal registry entries. Calculation executors must remain private and reachable only through the execution API. Add regression coverage for both single and batch registration results.


## Stage 66 — opaque registry boundary
Replace the externally mutable Map-shaped registry with a frozen opaque handle backed by private WeakMap state. Ensure registration and inspection return frozen executor-free metadata, preserve atomic batch registration, and reject forged registry objects.


## Stage 67 — engine construction options boundary
Validate the engine factory options as a plain own-data record before reading values. Reject accessors without execution, inherited/hidden/symbol/unknown keys, non-plain containers and unsupported domains while preserving the default ring-spinning configuration.


## Stage 68 — calculation identifier boundary audit
Require primitive nonblank string identifiers for registry lookup, presence checks and execution. Reject objects, symbols, numbers, null and blank strings before lookup or error formatting; prove hostile string-coercion hooks are never invoked. Preserve valid and unknown string-ID behavior. No formulas, units, machine settings or operational data are changed.


## Stage 69 — canonical calculation identifier grammar
Enforce one exact lowercase segmented identifier grammar at registration and all public lookup/execution boundaries. Reject uppercase, whitespace, control characters, repeated/leading/trailing separators and unsupported punctuation without silently normalizing IDs. Verify representative canonical RINGTEX IDs remain valid. No formulas, units, machine assumptions or operational data are changed.


## Stage 70 — prototype-isolated calculation input snapshots
Build the validated executor input record with a null prototype so omitted optional fields cannot appear as inherited Object members. Confirm special-looking input keys are treated as ordinary own data, and preserve detached immutable result trace inputs. No formula or operational workflow changes.


## Stage 71 — frozen executor snapshot and trace separation
Freeze the validated executor input snapshot once, pass that exact immutable snapshot to calculation code, and produce a detached immutable trace copy. Verify special own keys remain data in both boundaries and executor mutation cannot alter trace values.


## Stage 72 — frozen registry inventory snapshots
Make the direct registry inventory API return a frozen detached array of frozen executor-free metadata projections. Test caller mutation rejection and prove later registrations do not alter earlier snapshots.


## Stage 73 — atomic batch registration verification
Exercise multi-definition registration failures after an earlier successful item. Verify complete rollback for invalid IDs and duplicate conflicts, preservation of preexisting entries, and immutable ordered metadata on success.


## Stage 74 — engine facade batch input boundary
Verify registerMany rejects accessor, sparse and decorated definition arrays before registry mutation. Confirm getters are not invoked, failed batches leave inventory unchanged, and successful batches return immutable ordered executor-free metadata.


## Stage 75 — canonical input field names
Reject input schema names containing leading or trailing whitespace. Do not silently trim or rewrite field names; preserve exact identity across schema validation, calculation inputs and result traces. Confirm all existing RINGTEX field names remain valid.


## Stage 76 — prototype-isolated result trace inputs
Keep result trace input records null-prototype and frozen, so absent optional keys cannot appear through inherited Object properties. Preserve explicit special own keys as ordinary data and avoid redundant facade cloning of an already immutable registry result.


## Stage 77 — result trace envelope contract
Verify the exact public result field set and the alignment of the immutable identity descriptor with the trace envelope. Confirm provenance, assumptions and input snapshots remain immutable and the input record remains prototype-isolated at the public engine boundary. No formulas, units, machine assumptions or operational workflows are changed.


## Stage 78 — facade metadata snapshot isolation
Verify that caller mutation after registration cannot alter nested input schemas, enum arrays, assumptions or provenance in registration results, lookup results, inventory snapshots or later calculation traces. Verify each public nested collection remains immutable. No formulas, units, machine assumptions or operational workflows are changed.


## Stage 79 — canonical inventory integrity audit
Audit the complete assembled Rieter RING calculation inventory for unique canonical IDs, supported domain, nonblank formula/version/unit metadata, declared input schemas and assumptions, immutable nested metadata, executor privacy and immutable optional provenance. Do not imply that metadata presence proves source approval. No formulas, units or machine assumptions are changed.


## Stage 80 — calculation module assembly and ownership
Give each canonical calculation module a stable name, preserve explicit registration order, and preflight canonical IDs across module boundaries. Reject duplicate module names and report both owners when calculation IDs collide, before registry mutation. Keep the flattened definition list immutable and use the existing atomic registration boundary.


## Stage 81 — safe module assembly input boundary
Validate module lists, per-module definition lists, module descriptors and calculation ID properties through own descriptors. Reject accessors without invoking getters, sparse/decorated arrays, inherited/class instances and unsupported keys before registry mutation. Preserve ordered immutable assembly and existing collision diagnostics.


## Stage 82 — calculation module dependency integrity
Support explicit module-level `dependsOn` declarations. Reject unknown, repeated, self and cyclic dependencies, and require dependencies to appear before dependent modules without silently reordering registration. Validate dependency arrays through own data descriptors. Do not infer formula dependencies or change existing calculation definitions.


## Stage 83 — immutable module ownership inventory
Expose a frozen descriptive inventory from the validated module assembly: module names, explicit dependencies, ordered calculation IDs, per-module counts and aggregate counts. Keep formula bodies, input schemas and executor functions out of the inventory. Generate it from the same validation path as registration so invalid graphs or duplicate ownership cannot be described as valid.


## Stage 84 — versioned calculation catalogue comparison
Version the immutable module inventory and compare two snapshots. Report module and calculation additions/removals, calculation ownership moves, dependency changes and relative registration-order changes. Validate snapshot structure and reject malformed counts, duplicate IDs, invalid dependencies and accessor-backed fields. Do not infer formula equivalence or alter calculation behavior.


## Stage 85 — calculation definition history and compatibility review
Capture immutable, executor-free calculation metadata in a versioned catalogue. Compare retained calculation IDs field by field; flag input schema, domain or output unit changes as potentially breaking and formula changes for review. Validate metadata against module ownership. Do not infer mathematical equivalence or auto-approve changes.


## Stage 86 — catalogue release review gate
Add a release-readiness evaluator that verifies change classifications, allows metadata-only changes, and blocks formula or potentially breaking input/domain/output-unit changes until an explicit approve/reject decision with reviewer and rationale is supplied. Return immutable decision receipts. This is an in-memory policy gate, not persistent audit storage or identity authentication.


## Stage 87 — Catalogue history records
Create immutable, executor-free catalogue history record snapshots linking catalogue description, comparison diff and release readiness evaluation. No persistence or identity-authentication service is implied.


## Stage 88 — Catalogue history integrity check
History record fingerprints use deterministic canonical JSON and FNV-1a 32-bit, with a verification helper and tampering tests. The fingerprint is not cryptographic and does not establish authorship.


## Stage 89 — Catalogue history chain
Link verified catalogue history records in order using previous-link references and deterministic fingerprints. Verify index, predecessor and head consistency; reject invalid records. This remains non-cryptographic in-memory integrity checking, not authenticated audit storage.


## Stage 90 — Chain-to-record binding
Validate a catalogue history chain against the actual supplied records. Verify record count and match each independently verified history fingerprint to its link. Report mismatches without implying authenticated storage.


## Stage 91 — Catalogue history continuity audit
Audit ordered catalogue history records for exact transition continuity: each record's previous catalogue must match the preceding record's current catalogue. Revalidate catalogue snapshots and return an immutable indexed issue report. This is not cryptographic authentication or persistent audit storage.


## Stage 92 — Unified catalogue history integrity report
Combine chain structure, supplied-record binding and catalogue transition continuity into one immutable report. Preserve separate validity flags for each layer and indexed issue details; do not collapse distinct failure causes. The report is in-memory and non-cryptographic.


## Stage 93 — Catalogue history change summary
Provide immutable per-record and aggregate change summaries derived by recomputing diffs from verified snapshots. Include module/calculation additions, removals, moves, changed fields and compatibility classifications; reject invalid records.


## Stage 94 — Compatibility risk history analysis
Analyze compatibility risk across ordered verified history records. Report risk levels, escalation/de-escalation events, consecutive review periods and review outcomes in an immutable timeline.


## Stage 95 — Catalogue history semantic audit
Recompute each record's catalogue comparison and release review result from its snapshots. Detect re-fingerprinted records whose stored comparison or release decision does not match the derived semantics; report immutable indexed issues.


## Stage 96 — Integrated catalogue history integrity report
Combine chain binding, transition continuity and semantic comparison/release checks in one immutable report with independent status flags and categorized issues.


## Stage 97 — Defensive catalogue history audit
Add a defensive audit entry point that converts malformed collections and chain inputs into immutable findings, avoids invoking accessor-backed array entries, and preserves independent chain, continuity and semantic status where inputs permit.


## Stage 98 — Bounded catalogue history audit workload
Bound the defensive audit to 10,000 history records and reject oversized inputs before snapshot allocation or downstream chain, continuity and semantic checks. Return an immutable limit finding with declared and maximum counts.


## Stage 99 — Segmented catalogue history audit
Support independently chained history segments with a defensive audit of every segment and an explicit continuity check across adjacent segment boundaries. Enforce a maximum of 1,000 segments and the existing 10,000-record total bound; return immutable aggregate findings without treating separate segment chains as one authenticated chain.


## Stage 100 — Ordered segmented history assembly
Add deterministic assembly of independently chained history segments using explicit zero-based segment indexes and a declared total count. Sort segments by index, detect duplicates and missing indexes, reject inconsistent metadata and invalid segment chains, and verify catalogue continuity across ordered boundaries. Return the merged immutable record sequence only when all checks pass.


## Stage 101 — Assembled catalogue history review
Add a single review report over independently chained history segments. Only after deterministic assembly, per-segment integrity/semantic checks and cross-segment continuity succeed, derive the existing change summary and compatibility timeline from the ordered records. Withhold both derived views when assembly fails. Preserve independent segment-chain scope; do not claim a global authenticated chain or persistent audit storage.


## Stage 102 — Segment contribution review
Extend the validated assembled-history review with immutable per-segment contribution summaries. Report each segment's ordered index, half-open record range, record count, local catalogue-change summary and local compatibility timeline. Preserve empty segments explicitly and derive these views only after the complete assembly has passed validation.


## Stage 103 — Segment/global review reconciliation
Add an explicit consistency audit that verifies segment record ranges, detail coverage, additive catalogue-change totals, additive compatibility outcome totals and peak risk against the assembled global review. Keep escalation/de-escalation transitions global because transitions spanning segment boundaries are not additive from segment-local timelines. Suppress global derived summaries if reconciliation fails.


## Stage 104 — Catalogue history archive round-trip
Add a bounded JSON export/import boundary for audited catalogue history records and their chain. Verify the archive envelope fingerprint before running the complete chain, continuity and semantic audit; reject malformed, oversized, tampered or invalid archives. Imported data is returned as a deeply frozen snapshot. The FNV-1a fingerprint is a corruption check, not cryptographic authentication.


## Stage 105 — Version-aware archive assessment
Add a non-throwing import assessment that reports schema compatibility, validation phase and stable issue codes. Keep schema version 1 as the only supported archive contract until a historical version has an explicit documented shape and tested migration. Reject legacy and future versions rather than guessing, coercing or silently migrating them.


## Stage 106 — Archive restore preflight and backup gate
Add a non-mutating restore planner that validates the incoming archive and the current history independently before proposing replacement. Require a separate backup whenever current history is non-empty, expose explicit blocked/ready states, and never write or replace data as part of preflight. Preserve the warning that the archive fingerprint is not authentication.


## Stage 107 — Archive set comparison and restore preflight traceability
Add a bounded archive-set inventory that validates each archive independently and groups duplicate verified fingerprints without treating them as signatures. Add an immutable, caller-identified restore-preflight receipt that records the decision, incoming fingerprint, record counts and backup requirement while explicitly stating that no backup or restore has occurred. Keep actual persistence and execution outside this audit-only layer.


## Stage 108 — Backup snapshot verification
Add a non-mutating backup verifier that imports and fully audits a candidate archive, independently audits the expected current history, and compares both record and chain snapshots exactly. Distinguish invalid backup data from a valid but non-matching snapshot. This confirms content equivalence only; it does not prove that a file was durably stored, retained or authored by a trusted party.


## Stage 109 — Backup schedule and freshness audit
Add a bounded, read-only audit for timestamped archive snapshots. Validate each archive independently, calculate age against an explicit caller-supplied reference time and maximum age, and report fresh/stale/invalid counts plus the latest valid capture time. Reject future timestamps and invalid policies; do not imply that this API schedules backups, persists history or guarantees external retention.


## Stage 110 — Backup history continuity comparison
Compare up to 1,000 timestamped, independently validated archive snapshots in capture-time order. Classify unchanged snapshots, append-only extensions, shorter prefixes, divergent histories and ambiguous equal timestamps. Preserve source indexes, isolate invalid entries and disclose skipped invalid snapshots. These are structural comparisons only: a shorter or divergent archive is not proof of data loss, intentional reset policy must be considered externally, and fingerprints are not authentication.

## Stage 111 — Backup recovery candidate assessment
`assessCalculationCatalogueHistoryBackupRecovery(backups, referenceTime, maxAgeMs)` combines archive validation, freshness policy and adjacent snapshot comparisons to identify a unique newest fresh candidate for manual review. It blocks automated readiness when the series is invalid, no fresh valid candidate exists, the newest timestamp is ambiguous, or candidate-adjacent history comparisons indicate a shorter prefix, divergence or equal-time ambiguity. It never performs restore or writes data; a candidate is not an instruction to restore. Freshness, fingerprints and structural continuity do not prove durability, authenticity or completeness.


## Stage 112 — Unified backup and recovery audit report
Add `createCalculationCatalogueHistoryBackupAuditReport(backups, referenceTime, maxAgeMs)` as a single immutable view over backup freshness, adjacent history continuity, recovery-candidate review and duplicate archive fingerprints. Snapshot descriptor values once before composing the bounded read-only audits, expose aggregate relation/count summaries and stable issue codes, and never return serialized archive payloads. Reject unsafe or oversized inputs explicitly. The report does not restore or write data; duplicate fingerprints are not authentication, and freshness/continuity do not prove durable storage, trusted authorship or completeness.


## Stage 113 — Backup audit report trend comparison
Add `compareCalculationCatalogueHistoryBackupAuditReports(reports)` to compare an ordered, bounded series of Stage 112 summary reports. Validate and snapshot only the documented summary fields, preserve report order, require nondecreasing reference times, classify unchanged versus changed reports, and expose changed fields plus added/resolved issue-code sets. Mark freshness-policy changes separately so policy shifts are not mistaken for archive-content changes. Reject unsafe and oversized inputs; never re-open archives, authenticate reports or restore/write data.


## Stage 114 — Backup audit report integrity chain
Add an ordered, bounded chain over Stage 112 audit-report summary projections. Each link binds its index, prior link fingerprint, report-summary fingerprint and reference time; verification must validate both link continuity and exact correspondence to the supplied report series. Reject unsafe report fields, non-monotonic reference times and collections above 1,000. Use the existing FNV-1a 32-bit canonical-JSON fingerprint only as a non-cryptographic integrity signal; do not describe it as authentication or tamper-proof security. The chain contains no archive payloads and performs no restore or persistence.


## Stage 115 — Backup audit report-chain archive and restore preflight
Provide a bounded, versioned JSON archive for the Stage 114 report chain. Export only summary projections, never serialized backup payloads. Import verifies envelope fingerprint, schema, report projections and every chain link; reject unknown versions and archives above 1 MiB. Add a non-mutating restore preflight that validates incoming and current chains and requires a separate backup before replacing non-empty current history. No storage write or restore execution is performed.


## Stage 116 — Restore preflight decision receipt
Add immutable, caller-identified receipts for valid Stage 115 restore-preflight decisions. Bind the operation ID, review timestamp, incoming/current chain heads, report counts, backup-required decision and explicit `restoreApplied:false` state. Provide a verifier that detects field changes and rejects malformed receipts. Receipts are in-memory evidence of a reviewed preflight result only; they do not prove a backup was created, a restore was authorized or any write occurred.


## Stage 117 — Restore preflight receipt history chain
Add an ordered, bounded chain over Stage 116 restore-preflight receipts. Bind each link to its zero-based index, previous link fingerprint, exact receipt fingerprint, caller operation ID and review timestamp. Verify both link continuity and exact correspondence to the supplied receipt sequence; reject invalid receipts, unsafe accessors, duplicate operation IDs, decreasing review times and histories above 1,000 entries. Empty history is a valid genesis state. FNV-1a remains a non-cryptographic integrity signal; the chain is in-memory and does not authenticate reviewers, persist receipts or execute restore operations.


## Stage 118 — Restore preflight receipt history archive
Add a versioned, bounded JSON archive for the Stage 117 receipt-history chain. Export the verified chain and its complete compact receipt sequence; import checks the envelope fingerprint, schema, every Stage 116 receipt and exact Stage 117 link binding before returning deeply frozen data. Enforce a 1 MiB serialized-size limit and reject unsupported formats or tampering. The archive is a portable data representation only: no persistence, restore execution, reviewer authentication or cryptographic guarantee is implied.


## Stage 119 — Receipt-history archive restore preflight
Add a read-only preflight for replacing a current Stage 117 receipt history with a validated Stage 118 archive. Independently validate incoming archive and current chain/receipt sequence, expose counts and head fingerprints, and require a separate backup whenever current history is non-empty. Invalid input blocks replacement; every result explicitly records `restoreApplied:false`. This is planning only: it does not create a backup, authorize a reviewer or perform storage writes.


## Stage 120 — Receipt-history archive restore preflight decision receipt
Add an immutable, caller-identified receipt for a valid Stage 119 receipt-history archive replacement preflight. Bind the operation ID, review timestamp, incoming/current receipt-history head fingerprints, receipt counts, backup-required decision and explicit `restoreApplied:false` state. Verify the complete receipt fingerprint and decision/count consistency; reject malformed or edited receipts. The receipt records a reviewed plan only: it does not prove a separate backup exists, authenticate the reviewer, authorize replacement or execute persistence. FNV-1a remains a non-cryptographic integrity signal.


## Stage 121 — Receipt-history archive preflight decision receipt chain
Add a bounded, ordered integrity chain over Stage 120 decision receipts. Each link binds its index, previous link fingerprint, exact receipt fingerprint, operation ID and review timestamp. Verification checks each Stage 120 receipt, link continuity, order, unique operation IDs, exact receipt sequence and head fingerprint. The chain is immutable and limited to 1,000 entries; empty genesis is valid. FNV-1a is non-cryptographic and provides no reviewer authentication or restore authorization.


## Stage 121 — Receipt-history archive preflight decision receipt chain
Create and verify an ordered integrity chain over Stage 120 archive-plan decision receipts. Bind each link to its index, prior fingerprint, exact receipt fingerprint, operation ID and review timestamp. Reject invalid receipts, unsafe accessors, duplicate operation IDs, decreasing review times and histories above 1,000 entries; support an empty genesis. FNV-1a remains non-cryptographic and this in-memory chain does not authenticate reviewers, persist receipts or execute restoration.


## Stage 122 — Decision receipt history archive
Add a versioned JSON archive for the Stage 121 decision-receipt chain and its complete receipt sequence. Export requires a verified chain; import enforces a 1 MiB bound, supported format/version, envelope fingerprint, each receipt fingerprint and every chain link. Imported values are deeply frozen. This is a transport/verification format only: no persistence, authentication, backup creation or restore execution. FNV-1a remains non-cryptographic.


## Stage 123 — Decision receipt history archive restore preflight
Add a read-only replacement preflight for the Stage 122 archive. Independently validate the incoming archive and current Stage 121 chain, report both counts and head fingerprints, and require a separate backup when current history is non-empty. Invalid incoming/current state blocks replacement. Every result explicitly retains `restoreApplied:false`; no backup creation, authorization, persistence or restore execution occurs.


## Stage 124 — Expanded theoretical roving calculation suite
Add the eight requested fitil calculation groups to the canonical engine and Turkish UI: count/linear-density conversion; draft and reverse required tex; flyer RPM-to-twist and reverse delivery speed; theoretical production capacity from explicit active flyer count; bobbin net mass and length; Rieter RING fitil consumption; mathematical fitil/yarn-component relationship; target quantity and theoretical runtime. Inputs are user-supplied; no sensor, camera, laboratory measurement or model-specific defaults. Machine-specific limits and compatibility remain source-gated.


## Stage 125 — Birleşik KOPS hesaplama merkezi

Kops hedef/ağırlık, iplik kütle-uzunluk ve paket geometri ekranlarını tek bir KOPS merkezinde birleştir. Alt modülleri sekmeli gezinmeyle koru, mevcut kanonik formülleri aynen yeniden kullan ve ayrı navigasyon öğelerini tek merkez girişine indir. Yeni formül, varsayılan makine değeri veya Rieter'e özgü limit ekleme.


## Stage 126 — üç silindirli çekim bölgeleri

Mevcut çekim ekranını ve kanonik çekim hesaplamalarını genişlet. Kullanıcının girdiği ön, orta ve arka silindir çapı/devirlerinden çevresel hızları, koparma çekimini (orta/arka), ana çekimi (ön/orta), toplam çekimi (ön/arka) ve bölgesel çarpım kontrolünü hesapla. Tex tabanlı toplam çekimle karşılaştırmayı koru. Yeni bir navigasyon ekranı veya mevcut toplam çekim formüllerinin kopyası oluşturma. Üç silindirli düzen varsayımını açıkça belirt; makineye özgü ayar, apron etkisi veya limit uydurma.


## Stage 127 — hedef çekimden silindir devri

Mevcut çekim ekranına ters hesap alanı ekle. Hedef toplam çekim, hedef koparma çekimi, kullanıcı tarafından girilmiş silindir çapları ve referans arka silindir devrinden gerekli orta/ön silindir devirlerini ve türetilmiş ana çekimi hesapla. Ayrı ekran oluşturma; makineye özgü dişli, limit veya ayar varsayma.


## Stage 128 — Balon geometrisi ve referans hız

Yeni bir balon geometrisi ekranı ve kanonik hesaplama modülü ekle. Kullanıcının girdiği maksimum balon çapı, balon yüksekliği ve iğ devrinden çap/yükseklik oranını, ideal dik dairesel konik zarfın eğik uzunluğunu/yan alanını/hacmini, maksimum çap çevresini ve bu sınırdaki teorik referans çevresel hızı hesapla. Konik yaklaşımın gerçek iplik yolu, balon profili, gerilim, kuvvet veya kararlılık modeli olmadığını arayüzde açıkça belirt. Makineye özgü varsayılan, limit veya ayar ekleme.


## Stage 129 — Hedef iplik numarası birleşik planlayıcısı

Bir ekran içinde hedef iplik/fitil numarasını ortak numara dönüşüm motoruyla tex'e çevir; fitil-hedef tex oranından toplam çekimi, TPM ve iğ devrinden teorik çıkış hızını ve aktif iğ/verim senaryosuyla teorik üretimi bağla. İsteğe bağlı kullanıcı ön silindir çapı/devir girdisinden yalnız çevresel hız referansı hesapla. Makine ayarı/limit önerisi veya makineye özgü varsayımlar ekleme.


## Stage 130 — Çekim tutarlılığı karşılaştırması

Stage 129 planlayıcıya isteğe bağlı üç silindir çap/devir alanları ekle. Altı değer birlikte girilirse mevcut kanonik üç-silindir toplam çekim hesabı kullanılır; numara/fitil tex oranı ile yüzde farkı karşılaştırmalı gösterilir. Eksik alanları reddet. Üç silindirli teorik düzen varsayımını açıkla; Rieter makine ayarı/limit veya üretim reçetesi çıkarma.


## Stage 131 — Hedef planlayıcı giriş doğrulaması
Planlayıcıda zorunlu sayısal alanların geçerliliğini ve pozitif değerlerini hesaplama öncesi denetle. İsteğe bağlı ön silindir çap/devir çiftinin eksik girilmesini reddet; üç silindir karşılaştırmasında tüm altı değerin pozitif ve geçerli olmasını zorunlu kıl. Yeni makine varsayımı veya ayar reçetesi üretme.


## Stage 132 — Çekim bölgeleri ayrıntısı
Üç silindirli teorik karşılaştırma çıktısında koparma çekimi, ana çekim, bunların toplamı ve silindir hızları ile doğrusal yoğunluktan hesaplanan toplam çekim arasındaki yüzde fark gösterilir. Tüm hesaplar mevcut kanonik çekim formüllerini çağırır; sonuçlar makine ayarı veya arıza teşhisi değildir.


## Historical Stage 133 — Merkezi teknik soru ekranı (superseded; not in current product)
Bu kayıt yalnızca geçmiş geliştirme adımını açıklar. Stage 134 ile soru merkezi ana akıştan çıkarılmıştır; güncel RINGTEX ürününde soru-cevap, sohbet, yapay zekâ öğretmeni veya akademi ekranı bulunmaz. Güncel açılış ekranı yalnızca RING hesaplama merkezidir. Bu tarihsel not, özelliğin yeniden eklenmesine izin vermez.


## Stage 134 — Hesaplama merkezi ve çevrimdışı uygulama kabuğu

Merkezi soru-cevap ekranını ana akıştan çıkar; uygulama açılışını yalnızca ring iplik hesaplama kategorilerini gösteren Hesaplama Merkezi yap. Mevcut hesaplama ekranlarını ve canonical Formula Engine'i koru. Soru merkezi kaynak/test dosyalarını ve yalnızca bu ekrana ait stilleri kaldır. PWA manifesti, uygulama simgesi ve tüm çekirdek/UI modüllerini ilk kurulumda önbelleğe alan service worker ekle; kurulumdan sonraki hesaplamalar ağ bağlantısı gerektirmesin. Hesaplama dışı özellik, canlı veri veya yapay zekâ sohbeti ekleme.


## Stage 135 — traceable calculation output and offline history

Introduce a bounded device-local calculation history utility with safe handling for unavailable, malformed or quota-limited storage. Extend the yarn-count conversion interface to expose canonical Formula Engine trace metadata for each conversion step: calculation ID, formula, version, output unit, exact inputs, source attribution and assumptions. Persist the latest 30 conversion summaries locally, show recent entries, and allow the user to clear them. Preserve the existing numeric conversion helper API and all canonical formulas. Add regression tests for trace completeness, immutability, history bounds, malformed storage and clear behavior.

## Stage 141 — local history data integrity and storage feedback

Harden the shared device-local calculation history: validate timestamps, identifiers, labels, units, finite numeric values and nested JSON-compatible input snapshots; discard malformed records and deeply freeze returned snapshots. Report whether local storage is readable, surface save/clear failures in each calculation screen, and preserve category isolation. Cover malformed records, nested non-finite values, deep immutability, denied storage access, and quota/write failures with tests.

## Stage 142 — rounded-result representation consistency

Normalize rounded negative zero to ordinary numeric zero so equivalent displayed results do not carry a hidden sign bit. Preserve the established EPSILON-assisted rounding algorithm, supported 0–12 decimal-place range, and existing signed half-step behavior. Add regression tests for negative-zero normalization and positive/negative half-step boundaries; do not change textile formulas, unit conventions, or machine assumptions.

## Stage 143 — strict yarn-count conversion inputs

Route Nm, Ne, tex and dtex conversion inputs through the shared strict numeric validator. Accept Turkish decimal commas and decimal points while rejecting implicit JavaScript coercions, blank values, non-finite numbers and ambiguous separators. Preserve existing conversion constants, supported units, positive-result guards and canonical formulas.

## Stage 144 — twist conversion and coefficient numeric audit

Use shared strict numeric validation for yarn tex, TPM and spindle RPM in the twist workflow. Guard TPM-to-TPI and metric/English coefficient results against overflow and underflow to zero. Preserve the stated TPI divisor, Ne constant and alpha conventions; add tests for Turkish decimal commas, malformed numeric text and extreme finite values. Confirm the maximum finite TPM still yields a finite TPI under the stated divisor. Do not infer machine settings or change coefficient definitions.

## Stage 145 — drafting numeric and unit-boundary audit

Forward and reverse drafting workflows now use the shared strict decimal parser, including Turkish decimal-comma support and rejection of coercible or ambiguous values. Draft ratios, roller surface speeds, reverse-derived RPM, required input tex and comparison percentages are checked for finite, positive or finite-signed results as appropriate. Existing generic equations and entered-diameter/RPM assumptions are preserved; no machine-specific limits or settings are introduced. Regression tests cover malformed inputs and floating-point overflow boundaries.

## Stage 146 — spindle, twist, delivery and theoretical production consistency

Ring geometry and spindle kinematics now reject non-finite or non-positive derived results, and the ring kinematics screen uses the shared strict localized-number validator. Twist/delivery reciprocal conversions and theoretical ring-yarn output guard numeric overflow while preserving the valid zero-efficiency scenario. Target-production planning rejects overflowed scenario outputs. Regression tests independently cross-check RPM ÷ TPM against delivery speed and tex × delivery × active spindles against theoretical kg/h. These remain generic theoretical relationships, not machine-specific operating limits or measured output.


## Stage 147 — ring package geometry, yarn mass/length and cop target numeric audit

Harden the existing annular package-envelope, apparent-capacity, fill-percentage, yarn mass/length and whole-cop target calculations. Convert package dimensions to metres before evaluating the factored annular-cylinder expression; reject non-finite or underflowed derived quantities while retaining valid fill percentages above 100% as an input/assumption warning signal. Validate mass/length comparison differences and ratios, and enforce safe-integer cop counts plus finite planned net mass. Route the generic cop circumference reference-speed helper through the shared ring-kinematics implementation to avoid a duplicate equation. Keep tex as g/1000 m, mass as net yarn mass, and all dimensions/density as explicitly entered values. No winding path, package-build model, traveller slip, machine setting or Rieter-specific limit is inferred.


## Stage 148 — permanent calculation module catalog and synchronized navigation

Introduce one canonical permanent-module catalog for every implemented calculation screen. Generate the primary navigation from that catalog and render the calculation dashboard from the same definitions, preventing menu/dashboard drift and duplicate entries. Keep all currently implemented modules, including fitil and elastan workflows, discoverable from both navigation surfaces. Add integrity tests for unique stable IDs, expected module membership, and matching dashboard/navigation registration. Modules without a verified implemented screen are not presented as completed features; no speculative machine parameters or unrelated process modules are added.


## Stage 149 — elastane/Lycra numeric integrity and bobbin-yield validation

Audit theoretical elastane consumption, bobbin length and net mass, bobbin runtime, target-mass bobbin count and target-yarn component mass. Reject overflowed, underflowed or non-finite derived outputs and unsafe whole-bobbin counts rather than presenting misleading values. Keep dtex mass/length units explicit, efficiency as a user-entered scenario factor, and all machine-specific feed/draft assumptions user-supplied. Add boundary regression tests without changing existing elastane, fitil or ring calculation behavior.


## Stage 150 — core-yarn component mass-balance reconciliation

Strengthen the shared core-yarn calculation path so reconstructed final tex, elastane/sheath shares, and component hourly consumption remain mathematically consistent. Add finite-result guards at derived-value boundaries and regression scenarios that cross-check composition against component inputs and consumption percentages. Preserve explicit final-vs-undrafted elastane definitions and user-entered machine/feed assumptions; do not infer operating settings.


## Stage 151 — fitil calculation mass balance and numeric integrity

Cross-check roving tex, total draft, feed speed and delivered sheath-component tex as one conserved linear-density relationship. Separate efficiency-adjusted output from explicit roving waste when calculating required feed mass. Harden fitil count conversions, flyer twist/delivery, theoretical capacity, package mass/length, runtime and bobbin-count outputs against non-finite, underflowed and unsafe derived values. Add reciprocal and mass-balance regression tests; retain the permanent Fitil module and avoid inferring Rieter model-specific operating limits.


## Stage 152 — integrated fitil, elastane and core-yarn mass balance

Add cross-module regression scenarios linking roving tex and draft to the final sheath tex, elastane undrafted tex and draft to final elastane tex, and both component feeds to final yarn production. Reconcile efficiency-adjusted component outputs with core-yarn consumption and keep explicit roving waste as an additional feed requirement rather than silently changing final yarn composition. Preserve all existing permanent Fitil and Elastane modules; do not infer machine-specific operating settings.


## Stage 153 — ring yarn count and core-yarn component count conversion

Connect core-yarn component calculations to the existing canonical Nm, Ne, tex and dtex conversion helpers. Add direct count-unit conversion, final-count-to-component mass-share decomposition, and mixed-unit sheath/undrafted-elastane inputs that reconstruct final core-yarn tex and output count. Keep component count values explicitly labelled as tex-equivalent count representations, preserve final-versus-undrafted elastane semantics, and reject invalid, overflowed or underflowed conversions through the shared guards. Add round-trip, mass-share and mixed-unit regression tests; do not duplicate unit formulas or infer machine settings.


## Stage 154 — integrated core-yarn count engineering screen

Add a permanent Turkish first-class module for final yarn count decomposition and reverse reconstruction from sheath and undrafted elastane inputs. Reuse the canonical formula engine for every conversion and component calculation; show tex-based mass balance, component count equivalents, explicit elastane draft convention, formula traces, and category-isolated local history. Route the screen from the permanent module catalog, primary navigation and dashboard. Preserve all existing calculation modules and do not infer machine settings or machine-specific limits.


## Stage 155 — integrated ring process engineering chain

Add a permanent Turkish screen composing canonical engine calculations for delivery speed from spindle RPM and TPM, theoretical and efficiency/waste-adjusted output, spindle frequency/angular velocity, duration output, and reverse delivery-speed consistency. Show all scalar calculation traces and disclose the equations' assumptions. All production scenario factors are explicit user inputs; do not imply measured traveller speed, machine limits, guaranteed output or model-specific settings. Preserve existing modules.


## Stage 156 — drafting forward/reverse closure validation

Extend the existing permanent drafting workflow with explicit numerical closure checks. Forward calculations report the difference between the entered roving tex and the input tex implied by roller-derived total draft, plus the arithmetic closure of break × main versus total draft. Reverse calculations feed the derived middle/front roller RPM values back through the canonical forward roller-speed formulas and report reconstructed break and total draft differences. Preserve the existing engine formulas, trace records, local history categories and module navigation. Do not apply arbitrary pass/fail tolerances or machine-specific operating limits; expose numerical differences for engineering review.


## Stage 157 — büküm, numara ve ring çıkış zinciri çift yönlü kapanış kontrolü

Mevcut kalıcı büküm ekranını kanonik Formula Engine üzerinden genişlet. Tex değerinden Nm ve Ne karşılıklarını mevcut dönüşüm tanımlarını tekrar kullanarak göster; TPM→TPI, metrik/İngiliz büküm katsayısı ve iğ devri/TPM→çıkış hızı hesaplarını koru. Hesaplanan çıkış hızından mevcut ters büküm formülüyle TPM'yi, ters yönde tekrar çıkış hızını ve çıkış hızı×TPM ile iğ devri kapanışını doğrula. Sonuç farklarını sayısal değer olarak göster; keyfî tolerans, kabul eşiği veya makine ayarı üretme. Mevcut formül izleri, yerel geçmiş ve modül navigasyonu korunur.


## Stage 158 — çapraz modül mühendislik kapanışı

Kalıcı ring proses mühendisliği ekranında kanonik Formula Engine'in ayrı hesap modüllerini aynı girdilerle karşılaştır. Tex→Nm/Ne ve ters Nm/Ne→tex dönüşümlerini; TPM→TPI, RPM/TPM→çıkış hızı ve çıkış hızından ters TPM/çıkış hızı hesaplarını aynı zincirde göster. Teorik üretimi hem hedef üretim planlama formülünden hem bağımsız üretim formülünden hesaplayıp farkını raporla. Tüm adımların formül izlerini koru. Farkları sayısal olarak göster; keyfî tolerans, makine kabul eşiği veya makineye özgü varsayılan ekleme.


## Stage 159 — çekim zincirinde fitil/iplik kütle akışı kapanışı

Mevcut ileri çekim ekranında giriş fitili kütle akışını arka silindir çevresel hızı ve giriş tex ile; çıkış ipliği/kılıf bileşeni kütle akışını ön silindir çevresel hızı ve çıkış tex ile tek uç için teorik kg/saat olarak hesapla. İki akışın mutlak ve giriş akışına göre bağıl farkını göster. Kütle akışının tex (g/1000 m) ve m/dak birimlerinden türetildiğini açıkla. İdeal kayıpsız matematiksel karşılaştırmayı kayıp, kayma, nem, ölçüm belirsizliği veya makine arızası teşhisi olarak sunma; eşik veya ayar önerisi üretme. Mevcut çekim formülleri, geçmiş ve izler korunur.


## Stage 160 — birleşik fitil, elastan ve ring kütle dengesi

Mevcut özlü iplik numarası ekranına üçüncü, kalıcı proses hesaplama akışı ekle. Kanonik Formula Engine tanımlarını kullanarak fitil toplam çekiminden besleme hızını ve fitil giriş kütle akışını; elastan çekim oranından besleme hızını, çekim sonrası tex değerini ve elastan giriş akışını hesapla. Bunları kılıf, final elastan ve toplam nihai iplik teorik çıkış akışlarıyla ayrı ayrı karşılaştır. Toplam bileşen tüketimini bağımsız ring teorik üretim formülüyle kapat. Bütün makine ve proses girdileri kullanıcı tarafından sağlanır. Kapanış farkları ideal/kayıpsız matematiksel karşılaştırmadır; makine kabul limiti, kayıp tahmini veya arıza teşhisi değildir. Mevcut iki özlü iplik numarası iş akışı, geçmiş ve kalıcı modül korunur.


## Stage 161 — nihai iplikten geriye doğru proses çözümü

Mevcut özlü iplik ekranına ters proses hesaplama akışı ekle. Hedef nihai iplik tex ve final elastan yüzdesinden final elastan tex ile kılıf tex'i türet; çekim öncesi elastan tex değerinden gerekli elastan çekim oranını, kılıf tex ve fitil toplam çekiminden gerekli fitil tex değerini hesapla. Ring çıkış hızından fitil ve elastan besleme hızlarını kanonik formüllerle çöz. Bileşen toplam üretimini bağımsız ring teorik üretimiyle, yeniden kurulan nihai tex'i hedefle karşılaştır. Tüm girişler kullanıcı kontrollüdür; sonuç makine uygunluğu veya ayar tavsiyesi değildir. Mevcut modüller ve hesap izleri korunur.


## Stage 162 — ölçüm belirsizliği ve çekim hassasiyeti

Mevcut üç silindir çekim ekranına bağımsız bir hassasiyet analizi akışı ekle. Kullanıcı nominal giriş/çıkış tex, üç silindir çapı ve devrini; ayrıca tex, çap ve devir için ayrı bağıl belirsizlik yüzdelerini girer. Sekiz nominal girdinin tüm alt/üst kombinasyonlarını (256 köşe) kanonik çekim ve çevresel hız formülleriyle değerlendir; toplam çekim, tex çekimi, teorik çıkış tex ve tek uç kütle akışı için min–maks aralıkları üret. Sıfır belirsizlikte nominal sonuçla tam kapanış ve geçersiz belirsizliklerde doğrulama testleri ekle. Bu aralıklar istatistiksel güven aralığı değildir; kullanıcı kaynaklı ölçüm varsayımlarına dayalı deterministik sınır analizidir. Makine toleransı veya proses uygunluğu çıkarımı yapma.

## Stage 163 — tek değişkenli çekim duyarlılığı katkıları

Mevcut 256 köşe ölçüm belirsizliği analizine ek olarak sekiz nominal girdinin her birini ayrı ayrı alt/üst belirsizlik sınırlarına taşı; diğer yedi girdiyi nominal tutarak toplam çekim, doğrusal yoğunluk çekimi, teorik çıkış tex ve tek uç giriş/çıkış kütle akışı aralık genişliklerini hesapla. Teorik çıkış tex aralığının mutlak genişliğine göre girdileri sırala. Kullanıcı tarafından tanımlanan tex, çap ve devir belirsizliği sınıflarını koru. Tek değişkenli aralıkların toplanamayacağını ve istatistiksel varyans katkısı olmadığını açıkça belirt. 256 köşe deterministik sınır analizini, kanonik formülleri ve mevcut ekranı koru; makine toleransı veya proses uygunluğu çıkarma.

## Stage 164 — çekim ölçüm serisi ve nominal karşılaştırma raporu

Mevcut çekim hassasiyeti ekranına isteğe bağlı tekrarlı ölçüm serisi girişi ekle. Giriş/çıkış tex, ön/orta/arka silindir çapı ve devir serilerini noktalı virgülle ayrılmış Türkçe ondalık değerlerle al; boş serileri atla ve girilmiş her seriyi pozitif/sonlu değerlerle doğrula. Her seri için tekrar sayısı, ortalama, minimum, maksimum, aralık, en az iki tekrar varsa örnek standart sapması ve değişim katsayısı ile hassasiyet analizindeki nominal değere göre mutlak/bağıl farkı raporla. Tek ölçümde örnek standart sapması ve değişim katsayısı tanımsız gösterilir. Bu betimsel rapor ölçüm cihazı kalibrasyonu, belirsizlik bütçesi, proses kabul eşiği veya makine toleransı değildir; mevcut 256 köşe ve tek değişkenli analizleri değiştirme.

## Stage 165 — tekrarlı ölçüm ve kullanıcı belirsizlik sınırı karşılaştırması

Mevcut çekim ölçüm serisi raporuna, hassasiyet formunda kullanıcı tarafından tanımlanan tex, silindir çapı ve devir bağıl belirsizlik sınırlarını bağla. Her ölçüm serisi için uygun belirsizlik sınıfını göster; tekrarlı ölçüm mevcutsa örnek standart sapmasının ortalamaya oranından elde edilen değişim katsayısını, nominal değer farkının mutlak bağıl oranını ve kullanıcı sınırına göre boyutsuz karşılaştırma oranlarını raporla. Tek ölçümde tekrarlanabilirlik karşılaştırması, sıfır belirsizlikte oranlar tanımsız gösterilir. Eksik/bozuk belirsizlik sınıflarını reddet. Bu oranlar yalnızca betimsel kıyaslamadır; kapsama faktörü, kalibrasyon belirsizliği, ölçüm doğruluğu, proses kabulü veya makine toleransı değildir. Mevcut ölçüm istatistiklerini, 256 köşe analizini ve tek değişkenli duyarlılık sonuçlarını koru.

## Stage 166 — ölçülen girdi zarfı ve çekim çıktısı çapraz doğrulaması

Mevcut ölçüm serilerindeki gözlenen minimum–maksimum değerleri, ilgili girdinin kullanıcı tarafından tanımlanmış nominal bağıl belirsizlik aralığıyla karşılaştır. Ölçüm serisi bulunmayan girdilerde tanımlı belirsizlik alt/üst sınırlarını koru. Sekiz girdinin birleşik 256 köşe kombinasyonunu yeniden değerlendirerek toplam çekim, doğrusal yoğunluk çekimi, teorik çıkış tex ve tek uç kütle akışlarının ölçülen girdi zarfındaki deterministik aralıklarını hesapla; bunları yalnızca tanımlı belirsizlik aralığından gelen mevcut 256 köşe sonuçlarıyla kıyasla. Girdi ve çıktı aralığı taşmalarını ayrı ayrı göster. Gözlenen örnek min–maks değerleri fiziksel sınır, güven aralığı veya gerçek ölçüm belirsizliği bütçesi değildir; taşma otomatik uygunsuzluk kararı üretmez. Mevcut formülleri, hassasiyet analizini ve ölçüm raporunu koru.


## Stage 167 — ölçüm değişkenliğinin çekim çıktısına birinci dereceden hata yayılımı

Mevcut ölçüm serisi raporuna, en az iki tekrarı bulunan giriş/çıkış tex, silindir çapı ve devir ölçümlerinin örnek standart sapmalarını nominal çalışma noktası çevresindeki sayısal türevlerle teorik çekim çıktısına taşıyan birinci dereceden hata yayılımı ekle. Toplam çekim, doğrusal yoğunluk çekimi, teorik çıkış tex ve tek uç giriş/çıkış kütle akışları için her girdinin standart katkısını ve bağımsız girdiler varsayımıyla RSS birleşik standart değişkenlik göstergesini raporla. Tek ölçümlü ve ölçülmemiş girdileri katkı hesabı dışında bırak; katkı veren girdi sayısını açıkça göster. Bu yaklaşık sonuç korelasyon, sistematik hata, cihaz kalibrasyonu, toplam ölçüm belirsizliği veya güven aralığı değildir; bağımsızlık varsayımı doğrulanmadan gerçek birleşik belirsizlik olarak sunulmaz. Mevcut deterministik 256 köşe zarfı, ölçüm istatistikleri, hassasiyet ve çapraz doğrulama korunur.


## Stage 168 — ölçüm korelasyonları ve kovaryans destekli hata yayılımı

Çekim ölçüm raporundaki birinci dereceden hata yayılımını isteğe bağlı korelasyon matrisiyle genişlet. Kullanıcı, en az iki tekrarı bulunan ölçüm serileri arasındaki Pearson korelasyon katsayılarını JSON çift anahtarlarıyla girebilir; belirtilmeyen çiftler sıfır korelasyon varsayılır. Katsayıları -1/+1 aralığında doğrula, çiftlerin yinelenmesini engelle ve korelasyon matrisinin pozitif yarı tanımlı olmasını denetle. Kovaryans terimlerini işaretli sayısal türevlerle hesapla; korelasyon verisi yoksa mevcut bağımsızlık/RSS yöntemi aynen sürsün. Kullanıcı tarafından girilen korelasyonların kaynağı doğrulanmadan istatistiksel gerçek kabul edilmemesi gerektiğini açıkla. Sistematik hata, kalibrasyon, toplam belirsizlik veya güven aralığı iddiasında bulunma.


## Stage 169 — doğrusal olmayan deterministik hata yayılımı çapraz kontrolü

Kovaryans destekli birinci dereceden hata yayılımına, korelasyon matrisinin Cholesky faktöründen türetilen simetrik 2n kontrol noktaları eklendi. Her tekrarlı ölçüm girdisi için pozitif/negatif yönlerde deterministik noktalar oluşturulur; tüm girişlerin pozitif tanım alanında kalması zorunludur. Bu noktalardaki teorik çekim çıktılarının ortalaması, popülasyon standart sapması ve min–maks aralığı hesaplanır; birinci dereceden sonuçla farkı raporlanır. Bu yöntem deterministik bir kübür yaklaşımıdır; tam olasılık dağılımı, Monte Carlo simülasyonu, mutlak sınır veya güven aralığı değildir. Önceki kovaryans/RSS hesabı, 256 köşe analizi ve ölçüm serileri korunur.


## Stage 170 — sayısal türev adım kararlılığı ve yakınsama göstergesi

Çekim ölçüm hata yayılımındaki merkezî fark türevlerini beş bağıl adım büyüklüğünde (1e-3, 3e-4, 1e-4, 3e-5, 1e-5) yeniden hesapla. En küçük adımın türevini mevcut birinci dereceden kovaryans/RSS hesabında kullan; ardışık adımlar arasındaki en büyük bağıl türev farkını her çıktı için raporla. Bu fark sayısal adım duyarlılığına ilişkin tanısal göstergedir; evrensel tolerans, doğruluk garantisi veya otomatik kabul/red kararı değildir. Simetrik 2n kontrolü, ölçüm korelasyonları, 256 köşe analizi ve mevcut hesaplama modülleri korunur.


## Stage 171 — kovaryans katkı bütçesi ve ölçüm değişkenliği ayrıştırması

Birinci dereceden hata yayılımı raporunda her çıktı için bağımsız varyans toplamını, bunun standart sapma karşılığını ve korelasyon/kovaryans terimlerinin varyans üzerindeki net düzeltmesini ayrı göster. Kovaryans düzeltmesini bağımsız varyans toplamına göre yüzde olarak raporla; pozitif ve negatif etkinin birleşik standart sonucu hangi yönde değiştirdiğini açıkla. Korelasyon girilmediğinde düzeltme sıfır olmalı ve mevcut RSS sonucu değişmemeli. Bu ayrıştırma ölçüm belirsizliği bütçesinin yalnızca mevcut tekrarlı ölçüm girdileri ve kullanıcı tarafından sağlanan korelasyonlarla sınırlı yaklaşık bileşenidir; sistematik etkileri, kalibrasyonu veya tam belirsizlik bütçesini kapsamaz.


## Stage 172 — ölçüm serilerinde sağlam istatistik ve aykırı gözlem taraması

Her ölçüm serisi için medyan ve MAD (medyan mutlak sapma) hesapla. En az üç gözlem ve MAD sıfırdan farklı olduğunda modified z-skorunu 0.6744897501960817 × (x − medyan) / MAD olarak üret; mutlak skor 3,5 değerini aşan konumları yalnızca inceleme amacıyla işaretle. MAD sıfır olduğunda skorları tanımsız bırak ve otomatik işaretleme yapma. Ham ortalama, standart sapma, min–maks, nominal sapma ve mevcut mühendislik hesaplarının girdileri değiştirilmeden korunur; hiçbir ölçüm otomatik silinmez, düzeltilmez veya reddedilmez. Bu eşik evrensel proses sınırı ya da uygunsuzluk kararı değildir.


## Stage 173 — ölçüm serilerinde sıra trendi

Ölçüm değerlerinin girildiği sırayı koruyarak basit doğrusal regresyon eğimi, kesişim, R², ilk-son gözlem farkı ve yüzde değişimi hesapla. Eğimi ölçüm başına birimle raporla; artan/azalan/sabit yönünü betimsel olarak göster. Tek gözlemde trendi kullanılamaz işaretle. Bu analiz yalnızca giriş sırasını temel alır: zaman damgası, süreç nedeni, istatistiksel anlamlılık veya proses kontrol sınırı iddiası taşımaz. Önceki ortalama, standart sapma, medyan/MAD, aykırı gözlem taraması ve hesaplama girdileri korunur.


## Stage 174 — hareketli ortalama ve ardışık ölçüm farkları

Her ölçüm serisinde sabit üç gözlemli kayan pencere ile hareketli ortalama dizisi üret. Her komşu gözlem çifti için mutlak farkı ve önceki gözleme göre yüzde farkı hesapla; en büyük mutlak değişim ve en büyük mutlak yüzde değişimin konumlarını raporla. Üçten az gözlemde hareketli ortalama sunma; ardışık fark için en az iki gözlem gerekir. Bu göstergeler betimseldir, zaman/proses nedeni veya kontrol limiti çıkarımı değildir. Ham ölçümler ve önceki istatistikler değiştirilmeden korunur.


## Stage 175 — ardışık ölçümlerde lag-1 otokorelasyon göstergesi

Ölçüm sırası analizine, en az üç gözlemde ardışık değer çiftlerinin Pearson korelasyonunu veren lag-1 otokorelasyon katsayısını ekle. Önceki ve sonraki alt dizilerden merkezlenmiş kovaryans ve kareler toplamlarıyla hesapla; varyans sıfırsa veya örnek sayısı yetersizse tanımsız göster. Katsayıyı [-1,+1] aralığında sınırla ve yalnızca betimsel seri bağımlılığı göstergesi olarak sun. Zaman aralığı eşitliği, istatistiksel anlamlılık, proses kontrol sınırı veya nedensellik iddiasında bulunma. Mevcut sıra trendi, hareketli ortalama, ardışık farklar, ham ölçümler ve diğer hesaplamalar korunur.


## Stage 176 — ölçüm serilerinde üçlü hareketli standart sapma

Stage 174'teki üç gözlemli hareketli pencereye örnek standart sapmayı ekle. Her pencere için başlangıç/bitiş konumunu ve yerel örnek standart sapmayı hesapla; son pencere değerini ve gözlenen pencereler içindeki en büyük değeri raporla. Üçten az gözlemde sonuç üretme; sabit pencerede sıfır standart sapmayı koru. Bu değerler yalnızca yerel betimsel yayılım göstergesidir; proses kontrol limiti, alarm eşiği, zaman-normalleştirilmiş varyans veya makine kabul kriteri değildir. Ham ölçümler ve genel örnek standart sapması değişmeden korunur.


## Stage 176 — üç gözlemli hareketli standart sapma

Mevcut üç gözlemli hareketli ortalama pencerelerinin her biri için örnek standart sapma hesapla; son pencerenin yerel yayılımını ve en büyük hareketli standart sapmanın konumunu raporla. Üçten az gözlemde göstergeyi tanımsız bırak, sabit pencerede sıfır üret. Bu ölçüt yalnızca yerel betimsel yayılımdır; proses kontrol sınırı veya kararlılık kararı değildir. Önceki ölçüm sırası analizleri ve ham değerler korunur.

## Stage 177 — tekrarlı ölçümlerde alt grup karşılaştırması

Mevcut ölçüm serisi girişini geriye dönük uyumlu biçimde genişlet: noktalı virgül aynı alt gruptaki ölçümleri, dikey çizgi ayrı alt grupları ayırır. Birden fazla alt grup girildiğinde her grupta en az iki pozitif sonlu ölçüm zorunludur. Grup ortalamalarını, ortalamalar arası aralığı ve toplam ölçümlerden ağırlıklandırılmış birleştirilmiş grup içi örnek standart sapmasını hesapla; ayrıca grup ortalamalarının örnek standart sapmasını raporla. Tek gruplu eski girişlerde mevcut istatistikler değişmeden kalır ve gruplar arası kıyaslama kullanılamaz gösterilir. Sonuçlar yalnızca betimseldir; zaman eşitliği, proses kontrol grafiği, istatistiksel anlamlılık veya proses kararlılığı kararı değildir. Hiçbir ölçüm otomatik çıkarılmaz.


## Stage 178 — alt grup varyans bileşenlerinin ayrıştırılması

Birden fazla ölçüm alt grubu için genel ortalamayı, grup içi kareler toplamını, gruplar arası kareler toplamını ve toplam kareler toplamını hesapla. Toplam kareler toplamının grup içi + gruplar arası bileşenlere eşitliğini ölçekli sayısal toleransla doğrula; serbestlik derecelerini ve ortalama kareleri raporla. Grup içi ortalama kare pozitifse betimsel F oranını göster, sıfırsa tanımsız bırak. F oranını yalnızca veri setinin betimsel varyans bileşeni karşılaştırması olarak sun; hipotez testi, p-değeri, kontrol limiti veya proses kararlılığı iddiası üretme. Tek alt gruplu eski girişlerin diğer hesapları değişmeden korunur.


## Stage 179 — eşit olmayan alt grup büyüklüklerinde ağırlıklı ortalama yayılımı

Alt grup ortalamalarının yayılımı için grup büyüklüklerini frekans ağırlığı kabul eden ağırlıklı örnek varyansını ve standart sapmasını ekle. Ağırlıklı merkez mevcut genel ölçüm ortalamasıyla aynı olmalı; payda N - Σ(nᵢ²)/N biçiminde hesaplanmalı. Tek alt grup veya sıfır payda durumunda sonucu tanımsız bırak. Eşit grup büyüklüklerinde sonuç mevcut alt grup ortalamalarının örnek standart sapmasıyla eşleşmeli. Bu betimsel göstergeyi proses yeterliliği/kararlılık kararı veya istatistiksel çıkarım olarak sunma.

## Stage 180 — çekim bölgeleri ve silindir hızlarında ölçüm değişkenliği yayılımı

Mevcut tekrarlı ölçüm hata yayılımını, kanonik Formula Engine üzerinden koparma çekimi, ana çekim ve ön/orta/arka silindir çevresel hızlarını kapsayacak şekilde genişlet. Her yeni çıktı için mevcut merkezî fark türev kararlılığı, korelasyon/kovaryans, bağımsız RSS ve simetrik 2n deterministik karşılaştırma yöntemlerini aynen uygula; raporda mühendislik birimleriyle göster. Toplam çekim, doğrusal yoğunluk çekimi, teorik çıkış tex ve tek uç kütle akışı sonuçlarını koru. Yeni hesaplar yalnızca mevcut kullanıcı girdilerinden türetilir; makineye özgü parametre, tolerans, kabul limiti veya ayar önerisi eklenmez. Hata yayılımı tekrarlı ölçüm istatistiklerine dayalı yaklaşık analizdir; tam belirsizlik bütçesi, güven aralığı veya proses uygunluk kararı değildir.

## Stage 181 — büküm, iplik numarası ve çıkış hızında tekrarlı ölçüm belirsizliği

Büküm ekranına isteğe bağlı iplik tex, büküm TPM ve iğ devri RPM tekrarlı ölçüm serileri ekle. Her girilen seride en az iki pozitif ölçüm doğrula; serilerden örnek standart sapma hesapla. Kanonik Formula Engine üzerinden TPI, Nm, Ne, metrik/İngiliz büküm katsayıları ve teorik çıkış hızının birinci derece sayısal türev/RSS belirsizlik yayılımını göster; beş bağıl adımda türev kararlılığını raporla. Boş bırakılan seriler analize katılmaz. Bağımsız ölçüm girdisi varsayımını açıkça belirt; korelasyon, sistematik hata, kalibrasyon, güven aralığı, makine toleransı veya ayar önerisi üretme. Mevcut büküm hesapları, iz kayıtları ve yerel geçmiş korunur.

## Stage 182 — hedef üretim planında tekrarlı ölçüm belirsizliği

Hedef üretim planlama ekranına isteğe bağlı iplik numarası, iğ devri, büküm, tam kops net ağırlığı, verim ve fire/kayıp tekrarlı ölçüm serileri ekle. Her seri en az iki geçerli ölçüm içermeli; iplik numarası ölçümleri seçilen numara biriminde yorumlanmalı. Kanonik üretim hesaplama akışını yeniden kullanarak takım başına net kütle, teorik/net saatlik üretim, hedef süre ve ring çıkış hızının birinci derece sayısal türev/RSS belirsizlik yayılımını göster; beş bağıl adımda türev kararlılığını raporla. Verim ve fire sınırlarında geçerli tek taraflı fark kullan. Tam takım adedi ve takım üstü miktar ayrık/tamsayılı sonuç olduğundan türev belirsizliği olarak sunma. Hedef/mevcut kilogram ve aktif iğ sayısı sabit kabul edilir; ölçüm serileri bağımsız varsayılır. Sistematik hata, korelasyon, kalibrasyon belirsizliği, güven aralığı, makine limiti veya ayar önerisi üretme. Mevcut üretim planı, hesaplama izleri ve yerel geçmiş korunur.

## Stage 183 — RING fitil besleme ve bobin çalışma süresinde ölçüm belirsizliği

Fitil modülüne RING fitil bobini çalışma/besleme analizi ekle. Kanonik Formula Engine üzerinden fitil ve çıkış iplik numarası, iğ devri, büküm ve dolu bobin veya kalan fitil kütlesinden toplam çekim, fitil besleme hızı, bobin uzunluğu, teorik çalışma süresi ve makine fitil tüketimini hesapla. Bu girdiler için isteğe bağlı tekrarlı ölçüm serileri (her seride en az iki pozitif ölçüm) kabul et; birinci derece sayısal türev/RSS belirsizlik yayılımını ve beş bağıl adımda türev kararlılığını raporla. Aktif iğ adedi ayrık ve sabit girdidir. Ölçüm girdileri bağımsız varsayılır; korelasyon, sistematik hata, kalibrasyon belirsizliği, güven aralığı, makine toleransı veya ayar önerisi üretilmez. Mevcut sekiz fitil hesap grubu ve kanonik formüller korunur.

## Stage 184 — RING fitil–iplik kütle akışı kapanış doğrulaması

Birleşik RING proses mühendisliği ekranına isteğe bağlı doğrulanmış fitil tex girdisi ekle. Kanonik Formula Engine üzerinden fitil/çıkış iplik doğrusal yoğunluğu oranını, fitil besleme hızını ve %100 verim/%0 fire teorik bazında fitil tüketimini hesapla. Aynı aktif iğ sayısı ve ring çıkış hızıyla hesaplanan teorik iplik üretim kütle akışına karşılaştır; mutlak ve bağıl kapanış farkını göster. Kullanıcı fitil tex girmediğinde mevcut ekran ve kapanış veri yapısı değişmeden çalışmalı. Fitil tex, çıkış iplik tex değerinden büyük olmalı; makineye özgü çekim sınırı veya kabul toleransı varsayılmamalı. Formül izleri ve mevcut modüller korunur.

## Stage 185 — RING özlü iplik bileşen kütle akışı kapanış doğrulaması

Birleşik RING proses zincirine isteğe bağlı çekim sonrası final elastan tex girdisi ekle. Nihai iplik tex değerinden kılıf tex'i ayır; kanonik Formula Engine ile kılıf, elastan ve toplam bileşen tüketimini aynı ring çıkış hızı ve aktif iğ sayısında, verim %100 teorik bazında hesapla. Toplam bileşen kütle akışını bağımsız teorik ring iplik üretimiyle karşılaştır ve mutlak/bağıl kapanış farkını göster. Ham beslenen elastan dtex'i final elastan tex ile karıştırma; elastan tex nihai iplikteki çekim sonrası doğrusal yoğunluk olmalıdır. Girdi isteğe bağlı kalmalı; mevcut fitil dengesi ve diğer proses kapanışları korunmalı. Makineye özgü limit veya kabul toleransı varsayma.

## Stage 186 — elastan besleme hızı, çekim oranı ve final tex kapanışı

Birleşik RING proses zincirine isteğe bağlı ham elastan dtex ve elastan çekim oranı girdilerini birlikte ekle. Ring çıkış hızını mevcut iğ devri/büküm zincirinden al; kanonik Formula Engine ile elastan besleme hızını çıkış hızı/çekim oranından, ham dtex değerini tex'e dönüşümden ve çekim sonrası final elastan tex'i ham tex/çekim oranından hesapla. Ham dtex, besleme hızı ve aktif iğ sayısından teorik elastan kg/saat tüketimini üret. Kullanıcı ayrıca final elastan tex girdiyse hesaplanan değerle arasındaki farkı göster; iki veri kaynağını otomatik olarak eşitleme veya tolerans/uygunluk kararı verme. Ham dtex ve çekim oranı birlikte girilmelidir; her iki girdi isteğe bağlı kalır. Mevcut fitil ve özlü iplik kütle dengeleri korunur; makineye özgü çekim aralığı veya ayar önerisi eklenmez.

## Stage 187 — bilezik ve balon sınır çevresel hız çapraz doğrulaması

Birleşik RING proses ekranına isteğe bağlı ve birlikte girilen nominal bilezik çapı ile maksimum balon çapı girdileri ekle. Kanonik Formula Engine'deki ring kinematiği ve ideal balon geometrisi hesaplarını yeniden kullanarak her iki çap sınırındaki referans çevresel hızları, çap oranını ve hız oranını göster. İdeal dairesel geometri nedeniyle hız oranı/çap oranı kapanış farkını raporla. Bu değerler gerçek kopça hızı, gerçek iplik hızı, balon profili/kararlılığı, gerilim veya sürtünme modeli değildir; makineye özgü limit ya da ayar önerisi üretme. Girdiler isteğe bağlı kalmalı; mevcut proses, elastan ve fitil hesaplamaları korunmalı.

## Stage 188 — ideal kopça noktasal kütle merkezcil kuvvet hesabı

Birleşik RING proses zincirine isteğe bağlı ve birlikte girilen kopça kütlesi (mg) ile doğrulanmış etkin dönme yarıçapı (mm) ekle. Kanonik ring kinematiği modülünde iğ devrinden açısal hız/merkezcil ivme ve SI birim dönüşümleriyle ideal noktasal kütle merkezcil kuvveti F=m·r·ω² hesapla. Kütle veya yarıçap için makine varsayılanı üretme. Sonucu yalnızca ideal kinematik tahmin olarak göster; gerçek kopça hızı/gecikmesi, temas kuvveti, sürtünme, aerodinamik sürükleme, iplik gerilimi, dinamik ring etkileşimi, çalışma limiti veya ayar önerisi çıkarma. İki girdi isteğe bağlı ve birlikte zorunlu olmalı; mevcut proses ve geometri hesapları korunmalı.

## Stage 189 — ölçülen kopça devri ile iğ referans hızının çapraz karşılaştırması

Birleşik RING proses ekranına isteğe bağlı, kullanıcı tarafından ölçülmüş kopça devri (dev/dak) girdisi ekle. Bu karşılaştırma için nominal bilezik çapı da doğrulanmış olarak girilmelidir. Mevcut kanonik ring referans çevresel hız formülünü hem iğ devri hem ölçülen kopça devriyle çalıştır; iki çevresel hız, imzalı devir farkı, imzalı çevresel hız farkı, bağıl devir farkı ve hız oranını göster. Bilezik çapı tek başına bu ölçüm karşılaştırmasında kullanılabilir; balon çapı varsa mevcut balon geometri analizi de korunur. Ölçülmeyen kopça devri türetme veya varsayılan verme; devir farkını gerçek kayma, kopça gecikmesi, temas kuvveti, iplik gerilimi, kararlılık, kabul limiti ya da ayar önerisi olarak yorumlama. Formül izi ve matematiksel kapanış testleri ekle.

## Stage 190 — farklı birim sistemlerinde proses zinciri çapraz doğrulaması

Birleşik RING proses zincirinde çıkış hızını mevcut TPM yolu yanında TPI üzerinden bağımsız olarak hesapla: RPM / TPI ile in/min, ardından 39.3701 in/m ile m/min dönüşümü. Teorik iplik uzunluğunu delivery m/min × 60 × aktif iğ sayısıyla bul; kütle akışını aynı uzunluk üzerinden tex, Nm (1000/Nm) ve Ne (590.5/Ne) ile bağımsız hesapla. Sonuçları kanonik üretim ve çıkış hızıyla karşılaştır; mutlak kapanış farklarını raporla. Mevcut dönüşüm sabitlerini açıkça koru, farklı Ne konvansiyonlarını karıştırma, makine toleransı veya çalışma limiti çıkarma. Mevcut tüm opsiyonel proses hesapları ve kalıcı modüller korunmalı.

## Stage 191 — tartılmış kop paketi, net iplik kütlesi ve teorik uzunluk dengesi

Birleşik RING proses ekranına isteğe bağlı dolu kop ağırlığı, boş masura darası ve tartılan kop adedi girdileri ekle; üçü birlikte girilmeli. Kanonik Formula Engine üzerinden kop başına net iplik gramını ve toplam net paket kg değerini hesapla. Kullanıcı iplik tex değerinden kop başına ve toplam teorik iplik uzunluğunu türet; uzunluk × tex kütlesiyle paket kütlesini matematiksel olarak çapraz doğrula. Toplam paket kütlesini girilen çalışma süresinin senaryolu net üretimiyle karşılaştır, farkı yalnızca aritmetik karşılaştırma olarak etiketle; bunu gerçek fire, paketleme kaybı, kalite kabulü veya makine performans ölçümü sayma. Girdileri isteğe bağlı tut, eksik/negatif/tam sayı olmayan değerleri doğrula ve formül izlerini koru.


## Stage 192 — kop teorik oluşum süresi ve üretim süresinde kop eşdeğeri

Stage 191 tartılmış kop net kütlesi ve iplik uzunluğu dengesini genişlet. Bir kopun teorik iplik uzunluğunu mevcut ring çıkış hızına bölerek tek iğ için ideal oluşum süresini dakika/saat cinsinden hesapla. Girilen çalışma süresinin senaryolu toplam net üretimini kop net gramına bölerek teorik kop eşdeğeri, tam kop eşdeğeri, kalan net iplik gramı, kısmi kop dolum oranı ve saatlik kop eşdeğerini göster. Kapanışta tam kop kütlesi + kalan kütle toplamının senaryolu net üretime eşitliğini doğrula. Sonuçlar gerçek doffing/kop değiştirme çevrimi, makine zamanlaması veya fiilî kop sayımı değildir; tek iğ sabit çıkış hızı varsayımı ve toplam üretimden teorik eşdeğer yaklaşımı açıkça belirtilir. Tüm girdiler kullanıcı tarafından tartılmış/doğrulanmış kalır; makineye özgü varsayılan, limit veya ayar önerisi eklenmez. Önceki kop paketi, kütle dengesi ve tüm RING modülleri korunur.


## Stage 193 — aktif iğ başına kop ve net iplik dağılımı

Stage 192 toplam makine teorik kop eşdeğeri hesabını, girilen aktif iğ sayısı üzerinden eşit teorik dağılıma ayır. Aktif iğ başına net iplik gramı, kop eşdeğeri, tam kop eşdeğeri, kalan net iplik gramı ve kısmi dolum oranını hesapla. Makine toplamı ile iğ başına değerlerin çarpımını kütle ve kop eşdeğeri kapanışlarıyla doğrula. Toplam makine kop eşdeğerini değiştirmeden aktif iğ sayısının iğ başına eşdeğere etkisini test et. Eşit dağılımın yalnızca teorik varsayım olduğunu; gerçek iğ bazlı ölçüm, farklı kop dolumları, iğ duruşları veya fiilî doffing sayımı olmadığını açıkça belirt. Mevcut kullanıcı girdileri, paket hesabı, proses zinciri ve tüm kalıcı RING modülleri korunur.


## Stage 194 — hedef net üretim için gerekli aktif iğ sayısının ters çözümü

Birleşik RING proses zincirine isteğe bağlı hedef net üretim (kg/saat) girdisi ekle. Mevcut iğ devri, büküm ve iplik tex değerlerinden hesaplanan çıkış hızını; kullanıcı verim ve fire senaryosuyla birlikte kullan. Kanonik `ring.reverse.required-spindles` formülünü birleşik net verim `verim × (1 − fire)` ile çağırarak hedefi karşılayan minimum tam aktif iğ sayısını bul. Bulunan iğ sayısını aynı kanonik üretim planı ile, verim ve fire ayrı girdileri korunarak tekrar hesapla; net kapasiteyi, hedef üzeri kg/saat farkını ve yüzde marjını göster. Hedef girdisi isteğe bağlıdır; sıfır/negatif değer reddedilir. Hesap yalnızca matematiksel kapasite senaryosudur; makinenin fiziksel iğ adedi, model limiti, hız sınırı, kurulum veya operasyon önerisi değildir. Mevcut hesaplar ve modüller korunur.


## Stage 195 — hedef üretim, tam iğ sayısı ve çalışma süresi kapanış doğrulaması

Stage 194 ters iğ sayısı çözümünü çalışma süresiyle aynı senaryoda çapraz doğrula. Hedef kg/saat × girilen süre ile, bulunan minimum tam iğ sayısının kanonik net kg/saat kapasitesi × aynı süre sonucunu ayrı ayrı hesapla; toplam kg farkını raporla. Bir iğ daha az kullanıldığında kanonik net kapasitenin hedefin altında kaldığını doğrulayarak minimum tam iğ sınırını göster. Yeni formül kopyası oluşturma; mevcut kanonik ring.reverse.production-for-duration ve üretim planı formüllerini kullan, hesap izlerine ekle. Hedef üretim isteğe bağlı kalır; önceki proses zinciri ve tüm kalıcı modüller korunur. Bu doğrulama matematiksel senaryo olup fiziksel makine iğ kapasitesi veya çalışma limiti değildir.


## Stage 196 — hedef toplam net kilogram için gereken çalışma süresi

Birleşik RING proses ekranına isteğe bağlı hedef toplam net üretim (kg) girdisi ekle. Kanonik `ring.reverse.duration-for-target` formülüyle mevcut aktif iğ/verim/fire senaryosunda hedef miktara ulaşma süresini hesapla. Hedef saatlik üretim de girilmişse, Stage 194 minimum tam iğ planının kanonik net kapasitesiyle aynı hedef kilogram için ikinci süreyi hesapla; süre farkını göster. Her iki yolun kg/saat × saat kapanışını doğrula ve formül izlerine ekle. Hedef toplam kg girdisi isteğe bağlı ve pozitif olmalı; yeni formül veya makine varsayılanı ekleme. Mevcut proses ve modüller korunur; sonuçlar matematiksel senaryodur.


## Stage 197 — RING üretiminde verim ve fire kayıplarının ayrı kütle dengesi

Birleşik RING proses zincirinde kanonik teorik üretim, kullanıcı verim senaryosu ve fire/kayıp oranını ayrı adımlarda göster. Teorik üretimden verim sonrası brüt üretime geçişteki farkı verim kaynaklı kayıp; brüt üretimden satılabilir net üretime geçişteki farkı fire/kayıp kaynaklı kütle farkı olarak hesapla. Saatlik değerlerin yanında girilen çalışma süresine ait teorik, brüt, iki ayrı kayıp ve net kilogram miktarlarını raporla. Saatlik ve süre bazında toplam kütle kapanışlarını doğrula. Mevcut kanonik üretim formüllerini değiştirme veya çoğaltma; verim ve fire girdilerini ayrı tut. Bu ayrıştırma yalnızca kullanıcı senaryosunun matematiksel muhasebesidir, ölçülmüş makine kaybı/kalite kararı değildir. Önceki hedef iğ sayısı, hedef süre, kop, fitil, elastan ve tüm kalıcı modüller korunur.


## Stage 198 — iplik numarası, iğ devri ve büküm için ikinci senaryo karşılaştırması

Birleşik RING proses ekranına isteğe bağlı ikinci senaryo ekle. İkinci senaryoda iplik tex, iğ devri RPM ve büküm TPM kullanıcı tarafından ayrı girilmeli ve üçü birlikte zorunlu olmalı; makineye özgü varsayılan kullanılmamalı. Mevcut kanonik `ring.production.target-plan.delivery-speed`, `theoretical-kg-per-hour`, `saleable-kg-per-hour` ve `ring.reverse.production-for-duration` formüllerini yeniden kullan. Aktif iğ sayısı, verim, fire ve süreyi ilk senaryoyla aynı tutarak ikinci senaryonun çıkış hızını, teorik/brüt/net üretimini, süre net miktarını ve ilk senaryoya göre mutlak/bağıl farklarını göster. Teorik→brüt ve brüt→net kayıp kapanışlarını doğrula ve formül izlerine ekle. İlk senaryo sonuçları değişmeden kalmalı; ikinci senaryo yalnızca karşılaştırmadır, optimum ayar/kapasite/kalite önerisi değildir. Mevcut hedef iğ, hedef kilogram, kop, fitil, elastan ve tüm kalıcı modüller korunur.


## Stage 199 — RING iplik numarası, iğ devri ve büküm duyarlılık analizi

Birleşik RING proses zincirine isteğe bağlı kullanıcı kontrollü yüzde perturbasyon girdisi ekle. Girilen yüzde 0'dan büyük ve 100'den küçük olmalı; her parametre ayrı ayrı ± aynı yüzde değiştirilirken diğer girdiler sabit tutulmalı. Mevcut kanonik `ring.production.target-plan.delivery-speed`, `theoretical-kg-per-hour` ve `saleable-kg-per-hour` formüllerini yeniden kullanarak iplik tex, iğ devri RPM ve büküm TPM için alt/üst çıkış hızı ve teorik/net kg/saat sonuçlarını hesapla. Merkezî sonlu farkla teslim hızı, teorik üretim ve net üretim esnekliklerini; ayrıca net kg/saat farkını yüzde puan başına raporla. Duyarlılık adımı isteğe bağlıdır, makine varsayılanı veya tolerans değildir. Analiz tek değişkenli yerel matematiksel duyarlılıktır; değişken etkileşimi, gerçek makine cevabı, optimum ayar, fiziksel çalışma aralığı veya kalite sonucu değildir. Kanonik formüller, hesap izleri, Stage 198 karşılaştırması ve tüm mevcut RING modülleri korunur.


## Stage 200 — üç parametrenin birleşik RING proses duyarlılığı

Stage 199 tek değişkenli duyarlılık analizini, aynı kullanıcı tarafından belirlenen yüzde adımıyla iplik tex, iğ devri ve bükümün eşzamanlı değiştiği tam faktöriyel köşe senaryolarıyla genişlet. Üç değişkenin her biri ± adım değerini alırken sekiz birleşik kombinasyonun tamamını oluştur; her kombinasyonda kanonik çıkış hızı, teorik kg/saat ve net kg/saat formüllerini çalıştır. Sekiz senaryonun net üretim minimumu, maksimumu, yayılımı ve baz senaryoya göre farklarını göster. Tek değişkenli Stage 199 sonuçlarını koru; hesap izlerine bütün senaryo formüllerini ekle. Verim, fire ve aktif iğ sayısı sabit tutulur. Sonuçlar yalnızca seçilen yüzde çevresindeki matematiksel köşe senaryolarıdır; optimum ayar, gerçek makine çalışma aralığı, parametre etkileşiminin fiziksel doğrulaması veya kalite tavsiyesi değildir. Tüm mevcut RING hesapları ve kalıcı modüller korunur.


## Stage 201 — RING çok parametreli senaryolarda faktöriyel etki ayrıştırması

Stage 200'de hesaplanan sekiz ± köşe senaryosunu ortogonal 2³ faktöriyel modelle ayrıştır. İplik tex, iğ devri ve büküm için üç ana etkiyi; üç ikili etkileşimi ve üçlü etkileşimi ayrı katsayı/etki olarak hesapla. Çıkış hızı, teorik kg/saat ve net kg/saat için ortalama yanıtı ve yedi terimli modelden sekiz köşenin geri kurulma mutlak kapanış hatasını raporla. Etkiyi ±1 kodlu faktöriyel katsayının iki katı olarak tanımla; birimleri her yanıta göre koru. Katsayılar yalnızca seçilmiş matematiksel senaryo köşelerinin ayrıştırmasıdır; fiziksel nedensellik, makine dinamiği, optimum ayar, tolerans veya kalite sonucu değildir. Stage 199/200 sonuçları, kanonik formüller, hesap izleri ve tüm kalıcı RING modülleri korunur.


## Stage 202 — RING proses zinciri hız ve kütle kapanış doğrulaması

Birleşik RING proses zincirinde mevcut bağımsız hesap yollarını saatlik ve çalışma süresi bazında tek kapanış setinde birleştir. TPM ve TPI üzerinden hesaplanan çıkış hızlarını ana çıkış hızıyla karşılaştır. Toplam iplik uzunluğunu tex, Nm ve Ne doğrusal yoğunluk yollarıyla ayrı ayrı kg/saat ve girilen süreye ait kg değerlerine dönüştür; teorik üretim kütlesiyle farkları raporla. Verim sonrası brüt kütle, verim kaybı, fire kaybı ve net kütleyi süre bazında göster. Net kg/saat × süre sonucunu kanonik ters süre formülünün net kütlesiyle çapraz doğrula. Kapanış farklarını mühendislik birimleriyle ekranda ve testlerde doğrula. Yeni formül kopyası veya makine varsayılanı ekleme; tüm hesaplar mevcut kullanıcı girdileri ve kanonik formüller üzerinden yürütülür. Kapanışlar aritmetik tutarlılık kontrolüdür; gerçek makine ölçümü, kalibrasyon, tolerans, kalite kabulü veya çalışma limiti değildir. Önceki RING proses, kop, fitil, elastan, duyarlılık ve tüm kalıcı modüller korunur.


## Stage 203 — tartılmış kop paketi ile RING üretim ve aktif iğ kütle akışı uzlaştırması

Stage 191–193 kop paketi hesaplarını genişlet. Tartılmış dolu kop, masura darası ve kop adedinden elde edilen toplam net kütleyi; net kop gramı üzerinden bağımsız kop eşdeğerine dönüştür ve girilen kop adediyle karşılaştır. Kop başına tex temelli uzunluk ve toplam paket uzunluğundan hesaplanan kütleyi tartılmış net paket kütlesiyle yeniden doğrula. Tartılmış paket toplamını aktif iğ sayısına eşit teorik dağılımla bölerek iğ başına paket kütlesi ve kop eşdeğerini üret; aynı iğ başına süre net üretimiyle farkını göster. Kop adedi×net kop gramı, uzunluk×tex, paket toplamı ve iğ başına dağılım için ayrı kapanış farkları ekle. Mevcut ring.package kanonik formüllerini kullan; ölçüm girdileri isteğe bağlı ve birlikte zorunlu kalır. Paket üretim farkı gerçek fire/kalite/üretim kaybı olarak yorumlanmaz; iğ başına dağılım yalnızca eşit dağılım matematiksel varsayımıdır. Tüm önceki RING hesapları, modüller ve formül izleri korunur.


## Stage 204 — ölçülen fitil besleme hızı ile çekim ve kütle akışı uzlaştırması

Birleşik RING proses ekranındaki isteğe bağlı fitil tex girdisini, isteğe bağlı kullanıcı ölçümlü fitil besleme hızıyla genişlet. Ölçüm girildiğinde fitil tex de zorunlu olsun. Mevcut kanonik `ring.roving.total-draft`, `ring.roving.feed-speed` ve `ring.roving.consumption` hesaplarını yeniden kullan: tex oranından teorik besleme hızını/çekimi, ölçülen besleme hızından türetilen çekimi ve bu hızın ima ettiği fitil kg/saat tüketimini hesapla. Teorik besleme hızı, ölçüm, iki çekim değeri ve ölçümden türetilen fitil tüketimini iplik teorik kütle akışıyla karşılaştır; imzalı farkları ve bağıl besleme hızı farkını göster. Ölçüm yoksa mevcut fitil hesapları ve çıktı değişmeden kalmalı. Sıfır/negatif ölçüm reddedilmeli; makineye özgü çekim sınırı, kabul toleransı, kalibrasyon veya ayar önerisi çıkarılmamalı. Ölçüm yalnızca kullanıcının girdiği veridir; mevcut tüm RING modülleri ve formül izleri korunur.


## Stage 205 — fitil bobini kütlesi, uzunluğu, çalışma süresi ve aktif iğ tüketim dengesi

Birleşik RING proses zincirine isteğe bağlı fitil bobini net kütlesi (g), doğrulanmış fitil uzunluğu (m) ve bobin adedi girdilerini birlikte ekle; bu grup için fitil tex değeri de zorunlu olsun. Fitil uzunluğu × tex üzerinden bobin kütlesini ve net kütleden bağımsız bobin uzunluğunu hesaplayarak tek bobin kütle-uzunluk kapanışını doğrula. Mevcut kanonik fitil tüketim hesabını ve kullanıcı ölçümlü besleme hızı varsa onu yeniden kullan; aktif iğ başına gram/saat tüketiminden tek bobinin teorik çalışma süresini, uzunluk/besleme hızından bağımsız süreyi, toplam bobin stoğunun kütlesini/uzunluğunu, toplam aktif iğ tüketimine göre stok karşılama süresini ve saatlik bobin tüketim eşdeğerini üret. Toplam stok kütle-uzunluk kapanışını da test et. Bobin girdileri opsiyonel ve birlikte zorunlu, bobin adedi pozitif tam sayı olmalı; ölçüm veya makine varsayılanı üretme. Süreler eşit besleme varsayımına dayalı teorik değerlerdir; gerçek bobin değişim zamanı, duruş veya üretim planı değildir. Önceki fitil, RING proses ve bütün kalıcı modüller korunur.


## Stage 206 — ölçülen iplik çıkış hızı, fitil besleme hızı ve çekim kapanışı

İsteğe bağlı ölçülen iplik çıkış hızı (m/dak) girdisini ekle; kanonik teorik çıkış hızıyla imzalı ve bağıl farkını, ölçülen çıkış hızından teorik iplik kg/saat değerini hesapla. Ölçülen fitil besleme hızı da varsa çekim oranını ölçülen çıkış/besleme hızlarından türet ve fitil tüketimini bu ölçülen çekimle yeniden hesapla. Ölçülen fitil tüketimini ölçülen çıkış hızından hesaplanan iplik üretimiyle kütle akışı bakımından karşılaştır. Tek ölçüm girildiğinde diğer ölçümün varsayımını üretme; pozitiflik kontrolü uygula. Bu farklar matematiksel karşılaştırmadır, makine toleransı/kalibrasyonu veya ayar tavsiyesi değildir. Mevcut fitil bobini ve bütün RING modülleri korunur.


## Stage 207 — ölçülen ara hız ve iki kademeli çekim kapanışı

Fitil proses zincirine isteğe bağlı ölçülen ara çekim hızı girdisini ekle. Bu analiz yalnızca ölçülen fitil besleme hızı, ara hız ve iplik çıkış hızı birlikte mevcutsa çalışsın. İlk kademe çekimini ara/besleme hızı, ikinci kademe çekimini çıkış/ara hız oranından; toplam kademeli çekimi bu iki oranın çarpımından hesapla. Doğrudan çıkış/besleme toplam çekimi ile mutlak ve bağıl kapanış farkını göster. Ara hız pozitif doğrulansın; ara hız tek başına girilirse açık hata verilsin. Makine silindir geometrisi, çekim zonu veya ayar parametresi varsayma; bu yalnızca üç kullanıcı ölçümünün matematiksel oran analizidir. Önceki fitil bobini, ölçülen hız, proses zinciri ve bütün kalıcı modüller korunur.


## Stage 208 — ölçülen çıkış uzunluğundan bağımsız kütle akışı kapanışı

Ölçülen iplik çıkış hızı girildiğinde, aktif iğ sayısıyla saatlik toplam iplik uzunluğunu ayrıca hesapla. Bu uzunluğu iplik tex, Nm ve Ne doğrusal yoğunluklarına ayrı ayrı uygulayarak üç bağımsız kütle akışı (kg/saat) yolu üret; sonuçları kanonik üretim formülüyle karşılaştırıp her biri için kapanış farkını göster. Hesap yalnızca kullanıcı ölçümü ve girilmiş iplik numarası/aktif iğ sayısıyla yapılır; sıfırdan tolerans, makine limiti veya kalibrasyon sonucu türetilmez. Önceki kademeli çekim, fitil, kop ve tüm kalıcı modüller korunur.


## Stage 209 — ölçülen fitil girişinden bağımsız kütle akışı ve iplik çıkışıyla denge

Kullanıcı ölçümlü fitil besleme hızı girildiğinde, aktif iğ sayısıyla saatlik toplam fitil uzunluğunu bağımsız hesapla. Fitil tex, kanonik Tex→Nm ve Tex→Ne dönüşümleriyle üç ayrı kütle akışı (kg/saat) üret; bunları mevcut kanonik fitil tüketim formülüyle ayrı ayrı kapat. Ölçülen iplik çıkış hızı varsa ölçülen çıkış uzunluğundan türetilen iplik kütle akışıyla fitil giriş kütle akışını karşılaştır; çıkış hızı girilmemişse yalnızca mevcut teorik çıkış hızını kullan. İmzalı kg/saat farkı ve çıkışa göre bağıl farkı göster. Bu karşılaştırma gerçek proses kaybı, fire, verim veya kalite ölçümü değildir. Sadece kullanıcı ölçümlerini ve kanonik birim dönüşümlerini kullan; makine varsayılanı, tolerans veya ayar önerisi ekleme. Önceki fitil kademeleri, bobin hesabı ve tüm RING modülleri korunur.


## Stage 210 — Capacitor Android kabuğu, web varlık paketleme ve çevrimdışı kaynak bütünlüğü

Mevcut Türkçe RINGTEX arayüzünü ve kanonik hesaplama motorunu değiştirmeden Capacitor 8 Android sarmalayıcısının temelini ekle. Capacitor uygulama kimliği/adı ve webDir yapılandırmasını tanımla; web kaynaklarını bağımlılıksız Node.js derleme betiğiyle www/ içine deterministik kopyala. npm komutlarını ekle, üretilen web/Android klasörlerini Git dışında tut. Service worker önbellek listesini mevcut src ve assets ağaçlarının tamamıyla eşitle; yeni dosya eklendiğinde çevrimdışı testin eksik precache girdisini yakalamasını sağla. CI ortamında Node 22, JDK 21 ve Android SDK API 36 ile bağımlılıkları kur; hesaplama testlerini çalıştır, www varlıklarını üret, Capacitor Android projesini oluşturup senkronize et ve debug APK derlemesini doğrula. Makine parametreleri veya hesap formüllerini değiştirme. Bu aşama yalnızca Android derleme altyapısını doğrular; gerçek cihaz, çevrimdışı ilk kurulum, imzalı release APK/AAB ve uzun süreli kararlılık doğrulaması sonraki kabul aşamalarıdır.


## Stage 211 — Native/PWA çalışma zamanı ayrımı ve güvenli Service Worker başlatma

Capacitor Android çalışma zamanını PWA tarayıcı çalışma zamanından ayıran küçük, yan etkisiz bir platform yardımcısı ekle. Native Capacitor köprüsü `isNativePlatform()` ile doğrulandığında Service Worker kaydını engelle; köprü henüz hazır değilse capacitor:/ionic: URL şemalarını güvenli geri dönüş olarak tanı. PWA HTTPS/localhost kullanımında mevcut Service Worker davranışını koru; file: URL ve Service Worker desteği olmayan ortamlarda kayıt denemesi yapma. Ana uygulama girişinde bu kararı kullan. Yardımcı için native/PWA/protocol/service-worker yokluğu/bridge hatası testleri ekle ve helper dosyasını PWA çevrimdışı precache listesine dahil et. Capacitor'un yerel varlık sunumunda Service Worker'ı gereksiz yere devreye sokmamak, native köprü/ilerideki plugin entegrasyonuyla olası çakışmaları azaltmak içindir; native WebView depolama ve gerçek cihaz kalıcılığı ayrıca cihaz testleriyle doğrulanmalıdır. Hesaplama formülleri, modül kataloğu ve makine parametreleri değişmez.


## Stage 212 — Modern ve uyarlanabilir arayüz temeli

RINGTEX web/native kabuğu için modern görsel sistem güçlendirildi: daha belirgin başlık alanı, tutarlı yüzey/kart hiyerarşisi, kontrollü gölgeler ve etkileşim durumları, masaüstü/tablet/telefon kırılımları, mobil dokunma hedefleri, klavye odak göstergeleri, hareket azaltma tercihi ve sistem açık/koyu tema uyarlaması. Viewport meta etiketi `viewport-fit=cover` ile güncellendi; üst ve alt güvenli alanlar `env(safe-area-inset-*)` üzerinden hesaba katıldı. Mevcut modül kimlikleri, hesaplama mantığı ve modül menüsü değiştirilmedi. CSS/HTML kabul koşulları için otomatik test eklendi. Android 15+ edge-to-edge ve insets gereksinimleri Android Developers resmî kılavuzuna göre ele alındı; gerçek cihaz doğrulaması ayrıca gereklidir.

## Stage 213 — local calculation-history storage capability verification

Strengthen the local history storage health check so it verifies read, write, read-back and cleanup capability instead of treating read access alone as proof that persistence is usable. The check uses a dedicated probe key, restores any pre-existing value, and reports a clear unavailable state when writes or access fail. Add regression tests for write denial, successful probe cleanup and preservation of existing probe data. No calculation formulas, module IDs, or saved history records are changed.

## Stage 214 — Capacitor Android runtime update and native input configuration

Pin all Capacitor packages to the official 8.6.2 patch release. Configure the bundled SystemBars API for native safe-area handling with an initial viewport-fit cover hint, consistent with the existing viewport-fit=cover document and env(safe-area-inset-*) layout. Add an idempotent generated-project configuration step that sets the launcher activity to adjustResize and verifies the Android applicationId matches Capacitor appId. Integrate this step into local cap:sync and CI before native sync/build. Add unit tests for manifest validation, identity matching, idempotency and exact dependency/config pins. No calculation formulas or module IDs change.


## Stage 215 — Android emülatöründe gerçek uygulama başlatma duman testi

Android debug APK'sini API 36 Google APIs x86_64 sanal cihazına kur ve uygulamayı Android başlatıcısı üzerinden aç. Paket sürecinin, ana etkinliğin ve öne gelen pencerenin başladığını; ekran görüntüsünün üretilebildiğini ve uygulama sürecinde çökme kaydı oluşmadığını doğrula. API 36 emülatöründeki UiTestAutomationBridge kök düğüm hatası nedeniyle UIAutomator XML dökümüne bağımlı olma; bunun yerine pencere odağı ve ekran yakalama denetimlerini kullan. Emülatör donanım hızlandırmasını CI üzerinde etkinleştir; test adımına süre sınırı koy ve betiği bağımsız/tekrar çalıştırılabilir tut. Bu test uygulamanın emülatörde başlatılıp görüntü üretebildiğini doğrular; WebView DOM işlevselliği, gerçek fiziksel telefon, farklı üretici WebView davranışları, uzun süreli depolama, ekran/klavye etkileşimi veya imzalı dağıtım sürümünün kabul testlerinin yerine geçmez. Hesaplama formülleri ve kalıcı RING modülleri değiştirilmez.


## Stage 216 — Ürün kapsamı ve kalıcı modül koruma denetimi

Güncel uygulama girişini, kalıcı modül kataloğunu, dokümantasyonu ve erişilebilir GitHub geçmişini denetle. Eski Stage 133 soru merkezi kaydını tarihsel/superseded olarak işaretle; soru-cevap, sohbet, AI öğretmeni veya akademi ekranı güncel ürün özelliği değildir ve geri eklenmemelidir. Filtre (Filter) modülü, kullanıcı tarafından Fitil/Roving'den ayrı ve korunması gereken bir modül olarak tanımlanmıştır; ancak mevcut main kaynak ağacında filter/filtre modül kimliği, ekranı veya hesaplama uygulaması bulunamamış, erişilebilir eski RINGTEX aşama dallarında da bu ada sahip bir kaynak dosya bulunamamıştır. Filtre'nin önceki davranışına ilişkin doğrulanabilir işlev/formül tanımı bulunmadığından tahminî bir hesaplama oluşturulmaz. Bu açık koruma/geri kazanım eksiği olarak kaydedilir; Filtre'nin asıl işlevi kaynak veya doğrulanmış gereksinim bulunana kadar tamamlanmış sayılmaz. Fitil ve Elastan/Lycra modülleri ayrı kalır. RINGTEX'in Rieter RING kapsamı ve mevcut hesaplama motoru korunur.


## Stage 217 — machine-independent production time-loss scenario

Add a one-off scenario calculator that separates user-entered time losses for end breaks/piecing, doffing, cleaning/maintenance intervals and other stoppages. Calculate planned minutes, total downtime, available operating minutes, availability percentage and theoretical output difference using an explicitly entered kg/hour rate. Enforce that categorized downtime cannot exceed planned time; verify the time-to-mass closure and Turkish decimal-comma input. This is not a live production log, shift record, efficiency model, waste model or machine-specific limit calculator. Do not persist entered values.


## Stage 218 — Rieter G 37 machine-length calculator

Add the source-bound G 37 machine-length equation from official Turkish V7 brochure 3218-v7, p.26. Keep G 37's 1,632-spindle single-sided suction allowance separate from G 38's configuration constraints. Enforce double-sided suction from 1,296 spindles with IMD, no-IMD capacity by gauge/material, the on-request 144-spindle minimum, and the distinct G 37 1200 economic variant (1,200 spindles, 70 mm, single-sided, ROBOload, no IMD). Register the calculation in the canonical engine, expose a machine-specific screen, precache all new assets, and verify the equation against the brochure's 1,200-spindle example (47,185 mm) and the 1,824-spindle example (70,076 mm).


## Stage 219 — G 38 machine-width reference

Added a read-only G 38 machine-width reference to the existing machine-geometry screen using the official Turkish V5 brochure (3236-v5 tr 2410), page 31: 660 mm at spindle center, 1,062 mm with doffer inside, 1,380 mm with doffer outside, and 1,586 mm with optional ROBOSpin. These are distinct published reference dimensions, not additive components or a substitute for the machine-specific order/layout drawing. The same source-qualified values are recorded in the immutable G 38 reference catalog. No calculation formula, default, or machine configuration assumption was introduced.


## Stage 220 — G 38 bilezik, masura ve DUI referans matrisi

G 38 Türkçe V5 broşürü sayfa 31'deki bilezik çaplarını 70/75 mm iğ aralığına göre, masura boyu aralıklarını ve DUI seçenek notlarını mevcut makine geometrisi ekranında salt okunur tablo olarak göster. 75 mm satırındaki parantezli 54 mm değerini kaynakta göründüğü şekilde koru. DUI 16 bilgisini yalnızca LENA 28 ve 34 mm bilezik koşuluyla sun; DUI 18/20 için broşürün genel Rieter iğ aralığı ifadesinin ötesinde eşleştirme uydurma. Tablo bir parça uyumluluk doğrulayıcısı veya varsayılan seçim değildir. Yeni ekran içeriğini çevrimdışı uygulama kabuğuna al ve kaynak/uyarı metinleri için regresyon testleri ekle.


## Stage 221 — G 37 bilezik, masura, DUI ve makine genişliği referansları

Rieter G 37 Türkçe V7 broşürü sayfa 27'de yayımlanan 70/75 mm iğ aralığına göre bilezik çapı ve masura boyu seçeneklerini, DUI 18/20 genel iğ aralığı notunu, LENA 28 + 34 mm bilezik koşulundaki DUI 16 bilgisini ve dört ayrı makine genişliği referansını G37 ekranına ekle. 54 mm bilezik değerinin parantezli kaynak gösterimini koru. Verileri G37'nin kendi kaynak kataloğunda sakla; G38 verisinden türetme. Makine genişliği ölçülerini birbirine ekleme ve yerleşim/servis açıklığı garantisi verme. Telefon ekranında tablolar yatay kaydırılabilir olmalı. Testler ve Android emülatör CI başarılı olmadan birleştirme.



## Stage 222 — K 48 source-bound machine-length calculator

Add the K 48 machine-length calculation from the official Turkish V6 brochure 3237-v6, page 30. Preserve K 48-specific IMD dimensions: 630 mm at 70 mm gauge and 600 mm at 75 mm gauge. Keep C1/C2/C3 fixed lengths and single-/double-sided suction values from the brochure. Enforce 70/75 mm gauge capacities, single-sided suction up to 1,440 spindles, double-sided suction from 1,296 spindles with IMD, and no-IMD limits by gauge/material. Register in the canonical engine, add a phone-usable screen and offline cache resources, record geometry/width data in the source-versioned K48 catalog, and verify the brochure example (1,824 spindles, 70 mm, double-sided, IMD, winder link = 70,106 mm). Do not reuse G37/G38 IMD assumptions.



## Stage 223 — K 48 complete technical reference panel

Extend the K 48 phone screen with a source-bound technical reference table from the official Turkish V6 brochure, page 31: material/fiber length, cotton and man-made/blend yarn-count ranges, optional cotton count, twist, standard and VARIOspin draft, spindle speed, delivery speed, gauge-specific spindle capacity, ring diameters, tube lengths and DUI/LENA 28 compatibility. Preserve the V6 brochure's 8–130 mechanical draft value and explicitly note that the current product page states 8–120; do not silently reconcile source/revision differences. Keep all values informational and do not turn them into machine presets or operating recommendations. Correct the dashboard group heading CSS selector to match the rendered h4 element and add regression assertions for the K48 technical panel.


## Stage 224 — K 46 official HPS 25 spindle component reference

Add the official Rieter HPS 25 spindle brochure as a separate, source-qualified K 46 component reference. Record only the brochure's HPS 25 component data (Ne 20 and finer application, up to 25,000 rpm component speed, 18.5 mm wharve, DUI 18/20, tube length up to 230 mm) and its explicit K 46 compatibility listing. Clearly distinguish component maximum speed from complete-machine rated speed and distinguish model-family compatibility from proof of the spindle installed on a specific serial-numbered machine. Keep K 46 status PARTIAL_SOURCE_DATA; do not enable machine-specific calculations, create presets, or infer a K 46 speed limit. Add regression tests and preserve all K 46/K 48 source records.

## Stage 168 — raw measurement-series summary

Add a deterministic helper for directly entered same-unit laboratory measurement series. It reports sample count, arithmetic mean, sample standard deviation (n−1), minimum, maximum, range and CV%. Require at least two positive finite values, freeze the result, and test valid and invalid inputs. This is a standalone arithmetic summary; it does not classify quality or create records.


## Stage 169 — raw measurement series in quality screen

Connect the Stage 168 same-unit measurement-series statistics to the existing RING quality measurement screen. Accept one positive finite value per line, support Turkish decimal commas, and show sample count, mean, sample standard deviation (n−1), min/max, range and CV% as a separate optional summary. Keep the existing manually entered mean/standard-deviation workflow and scalar engine calculations unchanged. An empty series leaves existing results unchanged; a supplied series must contain at least two valid values. This is a transient calculation only: no quality classification, acceptance threshold, persisted quality record, machine inference or factory integration.


## Stage 170 — independent raw measurement-series summary

Give the optional raw measurement-series field its own action and result region so users can calculate series statistics without completing the unrelated yarn-count, twist, CV, or end-break input fields. Keep the main scalar calculation flow unchanged and keep the series summary transient. Show a dedicated validation message for invalid series input, preserve the entered text after errors, and correct the helper JSDoc placement. No quality classification, acceptance decision, persistence, machine inference or factory integration.


## Stage 171 — Android geri tuşuyla ana sayfaya dönüş

Android WebView geri tuşunun mevcut gezinme geçmişini kullanarak açık herhangi bir RINGTEX modülünden Hesaplama Merkezi'ne dönmesini sağla. Ana sayfadan bir modül açılırken tek bir geçmiş girdisi oluştur; modüller arasında geçişte ek geçmiş girdileri biriktirme. Geri tuşu veya uygulama içindeki ana sayfa seçimi bu girdiyi tüketerek ana sayfayı açmalı. Ana sayfadayken geri tuşunun uygulamadan çıkma davranışını koru. Tarayıcı popstate ve modül geçişleri için regresyon testleri ekle; çevrimdışı kabuk önbelleğini yenile. Formül motoru ve hesaplama sonuçları değişmez.


## Stage 173 — dynamic spindle speed profile

Add one shared, user-defined spindle-speed cycle to twist calculations, target production planning and ring kinematics. The profile models a linear ramp from entered start RPM to the entered normal operating RPM, a steady-running interval, a linear deceleration to an entered doffing RPM, and an optional doffing interval. Integrate RPM over each interval to calculate spindle revolutions per cycle and the cycle-equivalent average RPM. Use that equivalent RPM in delivery, ring kinematics and target production estimates when a complete profile is supplied; preserve fixed-RPM calculations when all profile fields are blank. Require all profile fields together, validate durations and RPM values, and make the repeating-cycle assumption explicit. No machine-specific RPM or timing defaults, automatic machine inference, live machine control or production records.


## Stage 174 — conical kops fill simulation

Add a theoretical kops-fill simulator inside the existing KOPS calculation center. Convert user-entered Ne/Nm/tex/dtex to tex; integrate user-entered linear spindle-speed ramps and steady running over a repeating cycle; calculate yarn delivery from the entered twist; exclude the doffing interval from yarn winding while including it in total cycle time; and derive per-cop yarn length, net mass and volume. Solve the radial build of a linearly tapered frustum around the measured tube diameter using an explicitly calibrated effective package density, then report top/bottom/mean diameter and fill percentage against an entered target diameter. Require explicit geometry, density, active spindle count, cycle count and complete speed profile. Add regression tests, a dedicated KOPS tab, offline precaching and a stage record. This is a theoretical homogeneous-package approximation, not live machine control, machine-specific operating guidance or a production record.


## Stage 175 — measured kops package-density calibration

Add a calibration helper and phone UI that derives effective package density from one fully wound, measured reference cop. Inputs are empty tube outer diameter, winding height, measured lower and upper package diameters, and measured net yarn mass. Calculate the tapered-frustum outer volume minus cylindrical tube volume, then derive average effective yarn-package density in g/cm³. Transfer the result into the Stage 174 fill-simulation density field, with explicit validation and regression tests. Keep the calibration sample-specific: do not generalize density automatically across yarn counts, twist, winding conditions or package structures. Advance offline cache and retain the theoretical-only, no-live-machine boundary.



## Stage 177 — integrated ready-roving to cop theoretical simulation

Add a single general RINGTEX educational simulation starting from user-supplied ready roving. The workflow captures roving count/unit/net mass and a user-editable fibre blend whose percentages must total 100%, then relates the roving linear density to a user-entered final yarn count. Compare elastane-free and elastane-containing mass-balance scenarios, with elastane modeled as a separate final-yarn mass share. Calculate theoretical yarn mass/length, mathematical linear-density ratio, net cop-count capacity and whole-cop requirement for a final kg target. Keep all fibre identities and blend percentages exclusively at the ready-roving input stage. Use the existing roving count conversion helper; no machine-specific constants, operating settings, speed/time guidance, live control, production records or machine compatibility claims are added. State explicitly that the ratio is mathematical only and that kops geometry remains in the measurement-based KOPS center.



## Stage 178 — measured package geometry in integrated simulation

Extend the integrated ready-roving-to-cop model with an optional measured reference package and target package geometry. Reuse the existing measured tapered-frustum calibration helper to derive a sample-specific effective package density, calculate the target package volume after subtracting the tube core, and estimate target net cop mass. The resulting mass feeds the existing whole-cop and final kilogram-target calculations. Manual net cop mass remains available when geometry inputs are omitted. Partial geometry input is rejected. This is descriptive, measurement-based geometry analysis only; no machine operating settings, winding speeds, timing profiles, or machine-control logic are included. Offline cache version advances to v24.


## Stage 179 — integrated simulation scenario management

Add an in-session scenario comparison panel to the ready-roving-to-cop simulator. Users can calculate multiple final-yarn count/elastane cases, name and save up to eight immutable result snapshots, compare theoretical final kg, target difference and required whole-cop count, and remove individual entries. Scenario snapshots are held in page memory only and cleared on refresh; no persistent storage or factory records are introduced. Offline cache advances to v25.


## Stage 180 — expanded scenario comparison and report

Expand the in-session scenario snapshots to retain the ready-roving count/unit/net mass, fibre blend, final yarn count/unit, elastane and loss assumptions, target mass, both elastane-free and elastane-included result sets, and optional measured-package calibration summary. The comparison table displays blend and both outcome columns, target status and required cop count. Add CSV export for the saved comparison set, with spreadsheet-formula escaping for user-entered text. Scenario data remains page-memory-only; no operational records or machine-control features are introduced. Offline cache advances to v26.


## Stage 181 — scenario integrity and measured-geometry reporting

Repair the scenario comparison renderer so its HTML is assembled with valid JavaScript string syntax. Extend each immutable snapshot's validation to check the ready-roving blend totals 100%, percentages remain in range, count metrics are non-negative integers, and measured reference/target geometries are either both complete or both absent. Retain the four measured diameters/heights and reference net mass in the snapshot. Add those measurements and effective density to the comparison table and CSV report. Manual net-cop-mass scenarios remain supported. No persistent storage, operational records, machine settings or control are added. Offline cache advances to v27.


## Stage 182 — mobile comparison and CSV integrity

Render saved scenarios as readable stacked cards on narrow screens while retaining the desktop comparison table. Move CSV serialization into a pure, testable core helper; keep every row's column count stable when optional measured geometry is absent, include the full reference/target geometry and calibration values, quote and escape cells consistently, and neutralize spreadsheet formulas only in user-entered text (not numeric negative values). Reject empty, oversized and malformed report collections. Keep the download URL alive briefly after the click for mobile browser compatibility. Scenario data remains page-memory-only. Offline cache advances to v28.


## Stage 183 — scenario detail disclosure and report schema validation

Add an accessible per-scenario detail disclosure that exposes the full input assumptions, both theoretical result sets, target status, and optional measured-package calibration values without changing the page-memory-only lifecycle. Strengthen CSV/report validation across nested input, fibre-blend, result, and package-geometry fields; return a deterministic report summary with scenario count, row/column counts, and measured-geometry count, and reject malformed rows before serialization. Add semantic table captions/header scopes, explicit status text, keyboard-visible focus states, and mobile-friendly detail layouts. Cover malformed nested data and CSV delimiter/quote/newline cases. Advance the offline shell cache to v29. No machine-specific operating instructions, settings, live control, or persistent operational records are introduced.


## Stage 184 — CSV record integrity and report preview

Refine scenario report validation to use one validated row set per serialization pass, reject malformed nested result objects and impossible negative elastane mass, and return measured/manual scenario counts alongside stable row/column dimensions. Show the report dimensions above the saved-scenario comparison so users can inspect export scope before downloading. Add a small CSV record parser in tests to verify exact 33-field rows when quoted delimiters and embedded newlines are present, plus summary and malformed-result tests. Advance offline shell cache to v30. Scenario storage remains in-session only; no operational machine settings or live control are added.


## Stage 185 — scenario consistency and mobile accessibility

Strengthen report validation with cross-field checks for elastane-free and elastane-included theoretical mass balance, target difference/status, whole-cop availability and required counts, shared base mass, shared cop mass, and measured-package mass consistency. Restrict report unit labels to the supported yarn-count systems. Correct the report-summary test contract to include both measured and manual counts. Improve the live-region boundary so assistive technology announces the compact report summary without treating the entire comparison table as a status message, and refine narrow-screen focus/detail behavior. Add malformed cross-field regression tests. Advance offline shell cache to v31. No operational machine settings, recipes, live controls or persistent factory records are introduced.


## Stage 186 — CSV text safety and report integrity

Expand spreadsheet-formula neutralization to Unicode whitespace and byte-order-mark prefixes while retaining the rule that numeric values (including negative differences) are never rewritten. Reject duplicate scenario names case-insensitively in report validation so exported comparisons remain unambiguous. Add regression coverage for Unicode/control-whitespace formula prefixes, exact 33-field parsed rows, BOM/CRLF output, numeric negative preservation and duplicate names. Correct the Stage 185 negative-target fixture so its required whole-cop count agrees with its hypothetical target and package mass. Advance offline shell cache to v32. No machine settings, recipes, live controls or persistent factory records are introduced.


## Stage 188 — Unicode-normalized scenario identity

Normalize scenario names to Unicode NFC before Turkish-locale case folding in duplicate-name validation. Keep the original display/export name unchanged. Add regression coverage for canonically equivalent composed/decomposed Turkish characters and surrounding whitespace. Advance offline shell cache to v34. This is report-integrity validation only; scenario snapshots remain in-session and no machine operation or persistent factory data is introduced.


## Stage 189 — measured package geometry boundary validation

Validate that both measured package diameters (bottom and top) are strictly greater than the measured tube outer diameter when creating a scenario snapshot and when validating a report snapshot. Add regression tests for invalid reference/target measurements and forged report data. Advance the offline shell cache to v35. This is a measurement-geometry consistency check only; it does not infer machine settings or provide operating instructions. Scenario data remains in-session only.


## Stage 190 — measured model structure validation

Validate the optional measured package model as a non-array object with a valid calibration object before reading its fields. Reject malformed scenario entries before inspecting scenario types, and distinguish an absent package model from invalid falsy values. Add regression tests for missing, null, array and incomplete model structures. Advance the offline shell cache to v36. This improves input/report robustness only; it introduces no machine settings, operating recipes, live controls or persistent factory records.


### Stage 190 test remediation

The first cumulative CI run executed 790 tests: 782 passed and 8 failed. The failures exposed a malformed UI handler insertion, one malformed test assertion, stale hard-coded cache-version expectations, an incorrect MAPE expectation, and a test fixture that did not reach the intended measured-mass validation. These are corrected in the validation branch; the service-worker cache advances to v37 because the shipped UI module was repaired.


## Stage 192 — manual spindle speed curve editor

Add a Turkish, offline-ready manual reference-curve editor to the existing RINGTEX calculation navigation. The initial points are approximate values transcribed from the user's machine graph and are explicitly marked as unverified. Users can edit position (mm) and speed percentage, add/remove points, reset the example, and see a responsive SVG curve and a position-weighted trapezoidal summary. Validate 2–40 points, 0–175 mm positions, 60–100% speed values and unique positions. Keep the curve in page memory only. Do not translate position into time or machine RPM, and do not feed this reference curve into production/twist calculations until the machine-axis meaning and time relationship are verified from source documentation or measurements.


## Stage 193 — KOPS winding-height curve integration

Share the manually edited winding-height/deviation curve in page memory between the curve editor and the existing KOPS calculation center. Add bounded linear interpolation at an explicitly entered winding height and optionally display the reference RPM from an explicitly entered base RPM. Place the curve editor alongside KOPS calculations and show the reference inside the KOPS fill-simulation form. Do not extrapolate outside the curve range, persist the curve, or silently apply the position-based percentage to the time-based fill simulation, production, or twist formulas; the winding-height progression over time must be independently measured/modelled before that coupling is valid. Advance offline cache to v41 and add interpolation/boundary regression tests.


## Stage 194 — selectable spindle-curve references

Extend the manual KOPS winding-height curve as an explicitly selectable reference in every existing calculation screen with a direct spindle-RPM input: roving runtime, target production, twist/delivery, ring kinematics, and ring process engineering, alongside the existing KOPS fill-simulation reference. In a selected module, the user enters winding height, reviews the interpolated percentage and derived reference RPM, then explicitly chooses whether to copy that value into the module's spindle-RPM field. Do not silently change calculation inputs or time-based speed profiles. Keep module connections off by default (preserving the existing KOPS connection default), and keep curve data in page memory only.
