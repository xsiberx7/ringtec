# Stage 541 — Assistant processing + textile calculation engine

- Home assistant now calls a local message processing module.
- Added working calculation dispatch for Ne count conversion, yarn length (kg + Tex), width unit conversion and fabric GSM (kg + area).
- Added glossary term/alias matching.
- Input validation and calculations use existing Formula Engine.
- Not a generative LLM, no remote model/API, no live factory data.
- Cache bumped to v22 and assistant processing module precached.
- CI and Android acceptance still pending.
