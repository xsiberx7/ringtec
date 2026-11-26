# RINGTEX calculation engine architecture — Rieter RING only

## Product boundary
RINGTEX calculates engineering values only for Rieter RING ring-spinning machines and yarns produced on those machines. It is not a generic spinning or textile calculation platform. Lycra/elastane is included only for a documented, compatible Rieter RING core-yarn configuration.

## Single-engine rule
All calculations use one shared calculation engine, unit layer, validator, registry, dependency graph and result-trace system. Formula modules may implement domain equations but cannot introduce parallel engines.

## Allowed calculation domains
- Ring yarn count: Ne, Nm, tex, dtex.
- Ring twist: TPM/TPI and explicitly sourced twist coefficients.
- Rieter RING drafting and delivery: total/zone draft, roving-to-yarn relationship, spindle rpm and delivery speed where model arrangement is known.
- Rieter RING kinematics: spindle count, ring diameter, traveller speed and package build where the exact configuration is sourced.
- Ring yarn output: theoretical production, explicit efficiency scenarios, shift/day totals, cop mass and count.
- Rieter RING core yarn: sheath/core final tex, elastane share, elastane draft/feed, component consumption and reverse solving for compatible attachments only.
- Ring machine energy and capacity scenarios using explicit input data.
- Rieter RING manuals and parameter references with candidate/reviewed/approved states.

## Excluded
All other machine manufacturers and machine families, open-end/rotor, air-jet, separate compact machine family, weaving, knitting, dyeing/finishing, generic blend recipes, inventory/order/quality/maintenance workflows and live factory integrations.

## Source and calculation contract
Each formula must declare stable ID, Rieter RING applicability, input schema, output unit, equation/convention, assumptions, source revision/page, verification state and tests. Extracted OCR/PDF values remain untrusted candidates until reviewed and approved.

## Core-yarn convention
The current helper contract expresses elastane draft as delivery speed / elastane feed speed and computes final elastane tex as undrafted tex / draft. The exact Rieter RING attachment documentation must confirm this convention before the result is used for process setup. No default Lycra draft, tension, filament fineness or speed is prescribed.

## Correctness gates
- Reject non-Rieter and non-RING applicability.
- Never invent machine limits or Lycra settings.
- Separate theoretical output, efficiency scenario and measured production.
- Show units, assumptions and source provenance in each result.
- Reverse solving and optimization require validated formulas and Rieter RING constraints.


## Extensible calculation engine (Stage 13)
New calculation modules should use `createCalculationEngine()` from `src/core/calculation-engine.js`. The facade enforces typed input schemas, declared-input-only execution, finite values and atomic batch registration while preserving the legacy registry API during migration. See `docs/STAGE-13.md`.


## Definition integrity (Stage 14)
The shared registry clones and freezes each input schema entry and nested enum list at registration. Module-owned objects and metadata accessors must not be able to alter a validated calculation contract after registration. Legacy graph helpers remain compatibility-only until an explicit migration proves removal is safe.


## Canonical engine composition (Stage 15)
`createRieterRingCalculationEngine()` composes the roving and core-yarn definition providers through one `createCalculationEngine()` instance. Existing pure helper functions remain the formula source and are protected by parity tests. No second execution engine is introduced.


## Reverse calculation composition (Stage 16)
Reverse production and mass-balance definitions are registered by the canonical Rieter RING engine. They wrap existing validated helper functions and retain explicit units, assumptions, and helper-parity tests. Reverse solutions do not assert machine feasibility.


## Calculation identity (Stage 58)
Each execution result now includes an immutable identity record containing the stable calculation ID, domain, formula version, formula expression/convention label, and declared output unit. This identity is a trace descriptor, not a cryptographic hash or proof of formula correctness; definitions must still be reviewed and sourced. Consumers should preserve it when exporting or comparing results.
\n\n## Trace identity consistency (Stage 59)\nCalculation result identity is checked against the calculation result trace fields (ID, domain, version, formula and output unit). Identity is a frozen descriptor; mutability regression tests protect its fields and consistency.\n

## Output boundary audit (Stage 60)
The canonical facade preserves the registry's numeric output contract: calculation values must be finite numeric primitives. Regression coverage confirms rejection of invalid values and propagation of calculation exceptions without partial result envelopes, while valid finite zero and signed outputs remain unchanged.


## Facade trace contract (Stage 61)
The public engine result envelope must retain the registry identity descriptor unchanged and keep its ID, domain, version, formula and output unit aligned with the corresponding result fields. Provenance remains a snapshotted immutable record; null source attribution remains explicit. Nested trace collections remain immutable at the facade boundary.


## Registration boundary audit (Stage 62)
The engine facade accepts only the supported `ring-spinning` domain at construction. Registration delegates definition inspection to the shared registry, which validates own enumerable data descriptors before reading metadata. This avoids executing a caller-supplied domain getter in the facade and preserves atomic rollback for batch registration.


## Immutable inventory snapshots (Stage 63)
The public engine inventory API returns a fresh frozen array on every call, with each metadata record frozen and detached from registry state. Nested schema and provenance structures retain their registration-time immutable snapshots. Inventory results omit calculation executors and cannot be edited by consumers; callers must request a new snapshot after registration changes.


## Batch registration input boundary (Stage 64)
The facade snapshots batch-definition arrays using own property descriptors before any registration begins. Only dense arrays containing enumerable data entries are accepted; accessors, holes and decorated array properties are rejected without executing entry getters. Registration remains atomic, and later caller mutation of the source array cannot change the batch being processed.


## Registration return boundary (Stage 65)
Single and batch registration return frozen public metadata projections, never the internal registry entries. The calculation executor is omitted from every registration response. The same projection helper is used by metadata lookup, keeping the facade's public inspection contract consistent while execution remains available only through `run`.


## Opaque registry boundary (Stage 66)
The calculation registry is now an opaque frozen handle backed by module-private WeakMap state, not a caller-mutable Map. Registry inspection and registration return frozen metadata projections without executors. The facade uses registry operations for lookup, presence checks and atomic batch registration; internal entries and the backing Map remain inaccessible through the handle. Direct registry APIs reject forged Map instances.


## Engine construction options boundary (Stage 67)
The engine factory now accepts a plain options record and validates its own property descriptors before reading values. Only an enumerable data property named `domain` is supported; accessors, inherited/hidden/symbol/unknown properties, arrays, class instances and invalid domains are rejected without invoking caller getters. An omitted options argument retains the canonical ring-spinning default.


## Calculation identifier boundary (Stage 68)
All public registry lookup, presence-check and execution paths require a nonblank primitive string calculation ID. This prevents accidental coercion of objects or other values at error-reporting boundaries and keeps the identifier contract consistent with registration. Invalid IDs are rejected before lookup; unknown but well-formed string IDs retain the established null/false/unknown-calculation behavior. No formula, unit, machine assumption or operational workflow changes.


## Canonical calculation ID grammar (Stage 69)
Calculation IDs are lowercase, begin with a letter, and use dot- or hyphen-separated alphanumeric segments. Registration, lookup, presence checks and execution share this grammar. Invalid punctuation, whitespace, control characters and uppercase IDs are rejected rather than normalized, so stored identity and caller references remain exact and deterministic. Existing canonical RINGTEX IDs follow this format.


## Prototype-isolated calculation input snapshots (Stage 70)
Validated calculation inputs are copied into a null-prototype record before the calculation executor is called. Optional fields whose names overlap inherited Object properties (for example `toString` or `constructor`) therefore remain truly absent when omitted. Explicit own data fields such as `__proto__` are treated as ordinary input keys, not prototype mutation instructions. Result trace inputs remain detached immutable snapshots.


## Frozen executor snapshot and trace separation (Stage 71)
The validated null-prototype input snapshot is frozen once and the exact same immutable object is passed to the calculation executor. The result envelope receives a detached frozen copy of those accepted own data fields. Special own keys such as `__proto__` remain data properties in the trace rather than changing its prototype.


## Frozen registry inventory snapshots (Stage 72)
The direct registry inventory API returns a frozen array containing frozen executor-free metadata projections. The snapshot is detached from registry state: later registrations do not alter earlier inventory results, and callers cannot mutate the returned collection or its entries.


## Atomic batch registration verification (Stage 73)
Batch registration is verified to roll back every partial addition when a later definition is invalid or duplicates an existing identifier. Existing registry entries remain available and unchanged. Successful batches return an ordered frozen array of frozen executor-free metadata.


## Engine facade batch input boundary (Stage 74)
The facade's batch registration snapshots the definitions array using own property descriptors before registry changes. Accessor entries are rejected without invoking their getters; sparse arrays and decorated arrays are rejected. Successful batches expose ordered immutable metadata only, while invalid batches leave the engine inventory unchanged.


## Canonical input field names (Stage 75)
Input schema field names must be nonblank and already trimmed. Leading or trailing whitespace is rejected rather than silently normalized, preserving exact field identity between schema declarations, caller input objects and calculation traces. Existing RINGTEX field names remain unchanged.


## Prototype-isolated result trace inputs (Stage 76)
Returned calculation trace inputs now retain a null prototype as well as immutability. This prevents omitted optional keys such as `toString` and `constructor` from appearing through inherited properties in result consumers. The engine facade returns the registry's already detached immutable result rather than rebuilding it into an ordinary object.


## Result trace envelope contract (Stage 77)
The execution result envelope has a fixed public field set. Its immutable identity descriptor must align with the envelope's calculation ID, domain, version, formula and output unit. Provenance, assumptions and input snapshots remain frozen; input snapshots retain a null prototype. Regression coverage verifies the complete contract on the public engine facade without changing any engineering formula or unit.


## Facade metadata snapshot isolation (Stage 78)
The public registration, lookup and inventory projections must retain detached immutable snapshots of nested input schemas, enum arrays, assumptions and provenance. Mutating caller-owned source objects after registration must not alter any public metadata view or later result trace. This is an immutability and provenance-integrity guarantee; it does not certify the truth of a source or change any engineering formula.


## Canonical inventory integrity audit (Stage 79)
The assembled Rieter RING engine inventory is checked as a whole: calculation IDs are unique and canonical; each definition declares the supported domain, nonblank identity/formula/unit metadata, input schema and assumptions; public metadata and nested collections are immutable; executors are not exposed. Optional provenance remains explicitly nullable and, when present, immutable. This audit does not infer source approval or change formulas.


## Calculation module assembly and ownership (Stage 80)
The canonical engine declares each calculation module by a stable module name and an explicit definition list. Assembly preserves declaration order, rejects repeated module names and noncanonical IDs, and detects duplicate calculation IDs before registry mutation while naming both conflicting modules. The flattened definition list is immutable; final registration remains atomic through the shared engine facade. No formulas, units or machine assumptions are changed.
