# Stage 168 — Raw measurement-series statistics

- Added a helper for summarizing a same-unit measurement series.
- Returns sample count, arithmetic mean, sample standard deviation (n−1), min/max, range and CV%.
- Requires at least two positive finite measurements and returns an immutable result.
- Added regression tests for arithmetic and invalid inputs.

**Boundary:** direct measurement summary only. No quality classification, quality record storage, machine-derived prediction or factory-system connection.
