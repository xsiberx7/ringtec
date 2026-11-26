# Stage 65 — registration return boundary

- Single registration now returns a frozen public metadata projection.
- Batch registration inherits the same safe projection through the single-registration facade.
- Internal calculation executors are omitted from registration responses.
- Metadata lookup and registration share one projection helper.
- Added regression tests for single and batch registration return values and retained execution behavior.
