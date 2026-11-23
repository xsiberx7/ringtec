# Stage 530 — Offline AI device eligibility policy tests

## Change
Extracted the offline model's hardware preflight decisions into the pure `assessSignals` policy boundary. Android still supplies the actual ABI, memory and free-storage signals; the extracted function does not introduce new permissions, device access, or model behavior.

Added JVM tests for:
- ARM64, 6 GB RAM and 3 GB free storage at the exact inclusive thresholds;
- RAM and storage immediately below their thresholds;
- non-ARM64 devices;
- Android low-memory state;
- unavailable system memory information;
- accumulation of independent eligibility failures.

## Safety and product behavior
This is a conservative preflight for the optional offline AI feature only. It does not guarantee that a model will run, and it does not block the core learning application. Publisher signature verification remains mandatory before model loading. No real factory operations or device/machine control are introduced.

## Verification
The Stage 529 backend pipeline passed: 242 backend tests and 21 Textile Academy tests, with zero failures. The Android CI rerun is being monitored separately; this stage is not marked Android-verified until Gradle unit tests, APK assembly, emulator instrumentation tests and APK checks complete successfully. No physical-device inference result is claimed.
