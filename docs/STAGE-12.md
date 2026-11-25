# Stage 12 — Continuous integration test workflow

## Delivered
- Added a GitHub Actions workflow for pull requests targeting `main` and pushes to the active RINGTEX feature branch.
- Uses a clean Ubuntu runner and Node.js 22.
- Runs the repository's existing `npm test` / Node built-in test suite.
- Grants read-only repository contents permission to the workflow job.

## Verification
- The workflow is committed but its first execution must complete on GitHub before any tests can be reported as passing.
- A workflow configuration file does not itself prove application correctness.
- Browser interaction, Android packaging and physical-device tests remain separate release gates.
