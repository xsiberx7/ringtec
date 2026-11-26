# Stage 67 — Engine construction options boundary

- Replaced parameter destructuring with descriptor-based options validation.
- Only a plain object with the optional own enumerable data property `domain` is accepted.
- Accessors are rejected without executing getters.
- Inherited, hidden, symbol and unknown properties are rejected.
- Arrays, class instances, null options and unsupported domains are rejected.
- The omitted-options default remains `ring-spinning`.
- Added focused constructor-boundary regression tests.
