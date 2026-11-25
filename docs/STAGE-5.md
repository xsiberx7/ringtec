# Stage 5 — reproducible verification and input boundaries

Node's built-in test runner covers ring-yarn count conversions, ring twist conversions and coefficient conventions, draft multiplication, ring cop gross/tare/net mass calculations, ring-machine scenario boundaries and core-yarn/Lycra calculations.

Run with `npm test` using a Node.js version that supports `node:test`.

These tests verify implementation consistency, not machine-setting authority. Rieter machine-specific formulas, factors, attachment limits and Lycra settings must be validated against the exact machine/attachment technical references before use. The application is technical and scenario-based; it does not manage live production, inventory, orders or factory operations.
