# Stage 4 — shared calculation graph

The repository contains shared graph primitives for deterministic calculation nodes, dependency ordering, missing-input/cycle detection and result tracing.

Scope correction: the graph is retained as shared infrastructure, but its domain catalog is restricted to ring yarn and ring-spinning machine calculations. Non-ring helpers are not part of the graph's supported domain.
