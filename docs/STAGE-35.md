# Stage 35 — Turkish interface and explicit machine inputs

## Changes
- Confirmed the document language is Turkish (`lang="tr"`).
- Removed the preset 1,824 spindle count from the fitil bobini bitiş süresi, yarım kops and hedef üretim planlama screens.
- Replaced the preset hint with instructions to enter verified total/active spindle counts for the actual Rieter RING configuration.
- Kept technical abbreviations and units such as tex, Nm, TPM and RPM in their standard notation.
- Added regression coverage for language declaration, removal of the fixed spindle default and required spindle inputs.

## Scope and safety of assumptions
- No machine-specific spindle count is assumed by the interface.
- Existing example values in automated test fixtures remain test data only; they are not UI defaults or machine specifications.
- No calculation formula or canonical engine definition changed.
- No energy, power or electricity calculation was introduced.

## Validation
The pull request CI is the acceptance gate. Stage 35 is complete only after the PR checks and the merged main-branch CI pass.