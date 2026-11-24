# TEXORA AI — Offline AI Model Distribution

## Approved delivery architecture

Application source and tests remain in the Git repository. The large LiteRT-LM model binary is a separate artifact; it must not be committed to normal Git history or bundled into every APK by default. The planned delivery channel is a versioned GitHub Release asset, subject to artifact provenance, license and upload validation.

## Selected model artifact

- Upstream repository: [litert-community/Qwen3-1.7B](https://huggingface.co/litert-community/Qwen3-1.7B)
- Model card license: Apache-2.0; preserve the upstream license and notices when redistributing.
- Exact candidate file: `Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm`
- App-pinned upstream revision: `d9b8a9126e5ac18591306eacd4311ba43b92421e`
- Expected byte count from the current Android artifact pin: `977,184,032` bytes (approximately 932 MiB / 977 MB decimal).
- Expected SHA-256 from the current Android artifact pin: `2eeffef7b51bc3e1225ea69fe7aa5f417397934b56a5b6c20cc068d6fd2c918b`.
- Android runtime currently pinned in Gradle: LiteRT-LM `0.18.1`.
- Model context metadata: 4,096 tokens.

The byte count and SHA-256 above are the values currently pinned in `PinnedOfflineModelArtifact.kt`. They are application-side acceptance values; they are not represented as an upstream cryptographic signature. Before mirroring or publishing, independently retrieve the exact pinned revision, recompute the byte count and SHA-256, and compare them with the app pin. If either differs, stop and investigate rather than silently changing the pin.

The upstream model card documents this INT4 artifact and its Apache-2.0 license. Runtime compatibility must be tested with the exact Android runtime version and the selected CPU backend; model-card performance claims on other devices are not TEXORA acceptance evidence.

## Trust model — important distinction

The current selected artifact path uses an app-release-pinned SHA-256 and byte count. This detects a changed, truncated or corrupted file relative to the values embedded in the application. It is **not** a cryptographic signature made by the upstream model publisher.

A separate ECDSA publisher-signature verification path exists in the Android trust gate when a publisher public key is configured. It must remain disabled unless TEXORA controls and securely pins the corresponding public key and has a documented signing process. Never accept a public key delivered only alongside the model.

## Planned download and installation flow

1. Publish the exact, license-cleared model binary as a versioned GitHub Release asset only after independently verifying the pinned upstream bytes.
2. Keep release metadata and expected artifact identity in application source; do not trust an unverified manifest downloaded with the model.
3. Download only after explicit user action, over HTTPS, into an app-private staging file. Show progress and allow cancellation; handle interrupted transfers safely.
4. Enforce the pinned maximum size while streaming and check available app-private storage before starting. The check must account for the new file, staging overhead and any existing verified model that must be preserved.
5. Verify exact filename, byte count and SHA-256 before installation. Never expose a partial file as installed.
6. Promote the staged file and integrity metadata using a rollback-safe replacement sequence. Keep the previous verified model until the replacement has fully passed validation.
7. Re-check installed artifact integrity before loading it into LiteRT-LM. Fail closed on mismatch, missing metadata, unsupported runtime or failed device preflight.
8. Once installed and loaded, inference must work with all network interfaces disabled. Only model acquisition depends on the network.

## Device and storage safeguards

- The model file alone is approximately 932 MiB. Additional free space is required for staging and safe replacement; the current 3 GiB preflight is provisional and must be validated on supported devices.
- Keep existing ARM64, RAM and low-memory checks provisional until real supported-device testing establishes the minimum.
- Do not silently download a large model on first launch or over mobile data.
- Do not delete a previously verified model until its replacement is fully downloaded and verified.
- Do not claim offline inference is available until a real Android device loads this exact artifact and generates a grounded answer while network access is disabled.

## Release and acceptance gates

- Independently verify the pinned upstream revision, byte count, SHA-256 and Apache-2.0 notices.
- Verify compatibility with LiteRT-LM Android 0.18.1 on the CPU backend, or deliberately update the runtime and retest before release.
- Publish the verified model as a versioned GitHub Release asset; test asset availability and a complete download.
- Test clean install, interrupted download, cancellation, low-storage rejection, corrupted asset rejection, replacement rollback and offline inference.
- Preserve Android application ID `com.burteks.ai` and the educational/simulation-only product boundary.

## Stage 682 — download policy groundwork (not yet wired to networking)

- Added a fail-closed HTTPS URL policy that requires an exact app-supplied host allowlist; wildcard hosts, credentials, fragments and non-default HTTPS ports are rejected.
- Redirect targets are resolved and checked against the same exact allowlist. Full responses must be HTTP 200 with the exact pinned content length. Resumed responses must be HTTP 206 with a matching byte offset, content range, segment length and pinned total size.
- Added JVM tests for URL validation, redirect rejection, full-response size checks and resume-range validation.
- This policy is not connected to a downloader. No production download host has been allowlisted, no Android INTERNET permission has been added, and no network request is initiated.
- The supplied Google Drive URL is a viewer-page link; its direct-download behavior, redirect chain, content length and range support have not been verified. It is therefore not accepted as an app download endpoint.
- The model binary, verified release asset, downloader, on-device runtime acceptance and real offline inference remain outstanding.

## Stage 683 — resumable downloader implementation (not yet activated)

- Added `PinnedOfflineModelDownloader` as a standalone Android component. It requires a caller-supplied HTTPS URL and exact-host allowlist; there is no built-in production URL or host.
- Redirects are handled manually and each target is revalidated. Only identity-encoded responses with exact pinned size are accepted; resume requires a matching HTTP 206 byte range.
- Partial downloads are kept in app-private staging with metadata bound to the source URL, pinned model revision, expected size and SHA-256. Cancellation and transient I/O interruption preserve the partial file for a later validated resume.
- A complete staging file is SHA-256 checked against the app pin before the downloader returns it. A mismatch deletes the partial artifact and resume metadata.
- The downloader is not connected to the WebView bridge or UI. No INTERNET permission, production host allowlist, automatic network request or model activation has been added.
- The Google Drive viewer URL still needs a real direct-download/redirect/range/size test and independent file hash verification before it can be considered as a source.
- Fresh Code Quality, PostgreSQL and Android CI runs for this change are pending. Device inference and actual model loading remain unverified.

## Current status

The exact filename, revision, byte count and SHA-256 are pinned in Android source, and the app currently supports selecting/importing a local model file with integrity checks. The GitHub Release asset, automated download flow, independent upstream hash re-check, device/runtime acceptance and real offline inference are not yet complete or verified. No interim APK/ZIP is delivered.

## Stage 684 — stale partial-state regression coverage

- Added Android JVM regression tests proving that an oversized partial model file is discarded before a new transfer is attempted.
- Added a regression test proving malformed resume metadata cannot authorize reuse of an existing partial model.
- These tests complement the existing cancellation-preservation and source-change invalidation tests.
- This stage changes test coverage only; it does not activate networking, configure a production host, add INTERNET permission or connect the downloader to the UI.
- Validation is pending on the new commit. The latest Android workflow must complete emulator instrumentation before this stage is considered fully verified.

## Stage 685 — downloader HTTP protocol regression tests

- Added a fake HTTPS connection to exercise the downloader's real response-handling path without downloading the 977 MB model in CI.
- A valid HTTP 206 response must receive the exact `Range: bytes=4-` request, pass Content-Range and segment-length validation, and append only the validated segment to the existing partial file.
- The short-body fixture confirms that a syntactically valid partial response is still not mistaken for a complete model; the downloader reports an incomplete transfer and leaves the staged bytes available for a later validated resume.
- A redirect to a host outside the caller-supplied exact allowlist is rejected before a second connection is opened.
- These are protocol simulation tests, not proof that the public Hugging Face CDN currently supports range requests from Android. A live small-range probe, complete artifact retrieval and independent SHA-256 re-hash remain required.
- No production host allowlist, INTERNET permission, UI wiring, automatic download, model activation or offline inference has been enabled. CI validation for this stage is pending.

### Stage 685 follow-up — Android unit-test compile correction

- The first Android workflow exposed a Kotlin test-source name collision: a local `metadata` file variable shadowed the helper function used to create resume metadata JSON.
- Renamed the helper to `resumeMetadataJson` so the JVM tests compile without ambiguity.
- The Android workflow that exposed this issue ran against the preceding PR merge ref; the corrected test source still requires a fresh Android CI run. No test pass is claimed yet.

### Stage 686 — HTTP fallback, encoding and cancellation coverage

- Added a fake-HTTPS regression test proving that when a resumed request receives HTTP 200, the old partial is truncated and the response is written from byte zero rather than appended.
- Added a compressed-response rejection test; a non-identity Content-Encoding must be rejected before the response body is opened or staged bytes are changed.
- Added a mid-stream cancellation test; cancellation preserves only the received prefix plus matching resume metadata, and does not promote or verify that incomplete file.
- These are deterministic local protocol simulations. They do not prove live Hugging Face CDN behavior or complete model download. Live Range testing, exact file retrieval and independent SHA-256 verification remain outstanding.
- The downloader remains unconnected to UI, has no production host allowlist, and has not enabled Android INTERNET permission or offline inference. CI validation is pending.

## Stage 687 — URL and range boundary regression tests

- Added URL-policy coverage for case-insensitive HTTPS host handling, trailing-dot host rejection, and HTTPS-only redirect targets.
- Added resume-range boundary cases: the range must end at the pinned final byte, and a resume offset at or beyond the expected artifact size is rejected.
- These tests exercise local policy decisions only. They do not validate a live Hugging Face redirect chain or the CDN's Range implementation.
- Android CI for the prior Stage 686 head was still running when these tests were committed; the new head requires its own complete CI run. No successful Android result is claimed.
- No production allowlist, INTERNET permission, remote-download UI, automatic download, or offline inference has been enabled.
## Stage 688 — strict remaining-range completion

- Code review of the new Stage 687 boundary test exposed that the resume policy accepted a syntactically valid but incomplete `206` range ending before the pinned file's final byte. The downloader would later detect the short total, but the policy itself was weaker than its contract.
- Tightened resume validation so a request using `Range: bytes=<offset>-` is accepted only when `Content-Range` ends at `expectedBytes - 1`, in addition to matching the offset, total size and segment length.
- Corrected the case-insensitive host test to compare host names without assuming `URI.host` returns a lowercased representation.
- Fresh CI is required for this correction. No live CDN probe or full model retrieval has been performed; no production host or network permission has been enabled.

## Stage 689 — strict range regression fixture correction

- The first full Android CI run for the Stage 688 head compiled both debug and release Kotlin sources, but the unit-test task failed on two assertions.
- Corrected the URL host assertion so it does not assume the Java URI implementation normalizes the returned host string's case.
- Corrected the downloader resume fixture to declare a `Content-Range` spanning from the requested offset through the pinned final byte, with the corresponding full segment `Content-Length`. Its deliberately short fake body still exercises the incomplete-transfer path after the response headers pass strict validation.
- The original fixture described only bytes 4–5 of a 977 MB artifact, so it correctly failed the newly tightened Stage 688 policy before reaching the incomplete-body assertion. This was a stale test fixture, not a reason to weaken the production range rule.
- The two test corrections require a fresh Android CI run. Debug/release compilation had progressed, but Android unit tests failed; emulator tests and APK-content validation did not run.
- No live CDN request, complete model download, independent model hash, production host allowlist, INTERNET permission, or offline inference is claimed.
