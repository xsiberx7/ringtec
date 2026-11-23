# Stage 545 — Legacy Akademi assessment API inventory

## Audit findings
- The Academy screen contract and Android smoke assertions now reflect explanatory lesson content and local lesson completion, not quizzes.
- Legacy assessment validation and scoring functions remain in `src/core/academy.mjs`.
- Public declarations remain in `src/core/academy.d.mts`.
- The backend contract test still imports, validates, and scores assessments in `BURTEKS-AI/backend/test/academy.contract.test.mjs`.
- `src/app/academy-catalog.js` still imports assessment validation and contains legacy assessment definitions (must be reviewed together).
- Legacy assessment CSS selectors remain in `src/app/styles.css`.
- Search results indicate no active screen renderer usage, but the contract test and catalog are explicit dependencies. A removal without coordinated edits would break tests/imports.

## Decision
Do not delete the API in isolation. Next change should remove assessment catalog and core API/types, contract fixtures/tests and CSS in one atomic reviewed change, while preserving lesson-progress storage, course validation, related glossary links and assistant Q&A.

## Verification
- Repository search performed for validateAcademyAssessment/evaluateAcademyAssessment/assessment.
- Node tests, CI, Android build/emulator and device validation were not run in this audit.
- No removal commit or release claim made.
