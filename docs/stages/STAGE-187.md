# Stage 187 — CSV round-trip and parser validation

- Strengthen the scenario CSV test parser so quotes are only legal at the start of a field, characters after a closing quote are rejected, and records outside quoted fields require CRLF line endings.
- Add malformed-quote regression cases, including unterminated fields and invalid quote placement.
- Verify round-trip preservation of empty optional package-geometry cells and all 33 CSV columns.
- Verify duplicate scenario names using Turkish locale case folding (I/ı and İ/i).
- Advance the offline shell cache to v33.

This stage is limited to report serialization validation and tests. Scenario data remains in-session only. It adds no machine operating guidance, settings, recipes, live controls or persistent factory records.
