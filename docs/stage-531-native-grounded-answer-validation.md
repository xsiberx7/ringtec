# Stage 531 — native grounded teacher output validation

## Change
Added a native Android output guard between LiteRT-LM generation and the WebView event bridge. The guard revalidates the original grounded request, parses the model response as JSON, accepts only the exact `answer` and `citationIds` fields, and checks answer size, citation shape, uniqueness, allow-list membership, and the presence of at least one direct source citation.

The validated JSON is normalized before it is returned by the native engine. Invalid output raises an error and therefore follows the existing runtime error path instead of being emitted as a successful generated response.

## Tests
Added JVM tests covering:
- valid answer with claim and direct source citations;
- malformed JSON and unexpected fields;
- citations outside the request allow-list;
- claim-only citations without a direct source citation;
- duplicate citations and non-string citation values;
- empty and oversized answers;
- rejection when the original request is not a valid grounded request.

## Scope and limitations
This is defense-in-depth validation, not proof that every sentence in a model answer is semantically entailed by the cited source. The existing WebView-side validator remains in place. The offline model remains optional and requires hardware preflight plus publisher signature verification. No physical-device inference result is claimed. No live factory operations, records, or machine controls are introduced.

## Verification status
Stage 531 code and tests are committed on the isolated `stage-531-native-answer-guard` branch. Android CI must pass unit tests, APK assembly, emulator instrumentation tests, and APK content verification before this stage is considered Android-verified. Stage 530's Android emulator workflow is still being monitored separately.
