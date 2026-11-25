# Stage 5 — reproducible verification and input boundaries

Node's built-in test runner covers ring-yarn count conversions, ring twist conversions and coefficient conventions, draft multiplication, ring cop gross/tare/net mass calculations and ring-machine scenario boundaries.

Run with `npm test` using a Node.js version that supports `node:test`.

These tests verify implementation consistency, not textile formula authority. Machine-specific formulas, factors and limits must be validated against authoritative Rieter technical references before use. The application is technical and scenario-based; it does not manage live production, inventory, orders or factory operations.
