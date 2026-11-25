# Stage 9 — ring-only scope and registry boundary

## Applied
- Locked the product scope to ring yarn and ring-spinning machine engineering.
- Removed elastane composition from calculation code and tests.
- Removed generic product scenario calculations as an unsupported parallel calculation path.
- Replaced generic scenario comparison with ring-machine-only scenario comparison requiring a machine model.
- Rewrote module catalog, roadmap and architecture documentation around RINGTEX.
- Added a central registry that accepts only the `ring-spinning` domain and requires formula, input schema, output unit, version and source metadata.
- Kept the shared calculation graph as infrastructure; it is not a separate domain module.

## Retained
Yarn count conversion, ring twist, draft multiplication, ring cop/package mass, ring-machine scenarios and the shared graph/validation foundation.

## Explicitly excluded
Elastane/blend composition, generic product management, KH placeholder, non-ring spinning technologies and unrelated textile processes.

## Verification
The Node test suite now covers the retained ring-yarn helpers and the registry boundary. Run `npm test` before merging this branch.
