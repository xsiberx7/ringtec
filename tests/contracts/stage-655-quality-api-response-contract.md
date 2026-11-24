# Stage 655 contract checklist

- [ ] Success responses use schema_version 1 and ok=true.
- [ ] Error responses use schema_version 1, ok=false and a stable error code.
- [ ] Unknown error codes are mapped to INTERNAL.
- [ ] User-facing error messages do not expose SQL, stack traces, credentials or private record contents.
- [ ] List responses require data.items and data.page.
- [ ] Detail responses distinguish null (not found) from malformed data.
- [ ] Version mismatches are rejected rather than guessed.
- [ ] UI state helper distinguishes idle/loading/error/empty/not_found/ready.
- [ ] Client helper performs no network request and stores no credentials.
- [ ] Server-side authentication, authorization and rate limiting remain mandatory.
- [ ] Node tests cover valid, malformed, incompatible, error and UI-state cases.
- [ ] No live factory operation or control surface is introduced.
