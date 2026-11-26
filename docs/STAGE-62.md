# Stage 62 — facade registration descriptor safety

- Restricted engine construction to the supported `ring-spinning` domain.
- Removed the facade's direct read of caller-provided `definition.domain`; registration now delegates to the registry's descriptor-safe metadata validator.
- Added regression tests proving domain getters are rejected without execution.
- Added batch rollback coverage for an unsafe later definition.
- No formulas, units, machine settings or operational data changed.
