# Stage 62 — facade registration descriptor safety

- Restricted engine construction to the supported `ring-spinning` domain.
- Removed the facade's direct read of caller-provided `definition.domain`; registration now delegates to the registry's descriptor-safe metadata validator.
- Added regression tests proving domain getters are rejected without execution.
- Added batch rollback coverage for an unsafe later definition.
- No formulas, units, machine settings or operational data changed.

## Verification

- GitHub Actions run: [45757785306](https://github.com/xsiberx7/RINGTEX/actions/runs/45757785306)
- Result: **success** (test job completed successfully).
- Verified commit: `3373c1c0ace314867360fe354c15aeb1354ab9dd`.
