# Stage 169 — Raw measurement series in quality screen

- Added a line-based parser for same-unit measurement values.
- Turkish decimal commas are supported; blank lines are ignored.
- Connected the optional series field to the existing quality screen.
- Displays sample count, mean, sample standard deviation (n−1), min/max, range and CV%.
- Existing scalar calculations remain unchanged; no quality records are stored.

**Boundary:** transient arithmetic summary only. No quality classification, acceptance threshold, machine inference or factory integration.
