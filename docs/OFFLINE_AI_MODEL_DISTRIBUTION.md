# TEXORA AI — Offline AI Model Distribution

## Accepted distribution decision

The Android application source remains in the Git repository. The large LiteRT-LM model binary is distributed separately as a GitHub Release asset; it is not committed to the normal Git history and is not bundled into every APK by default.

## Current candidate

- Model ID: `qwen3-1.7b-litertlm-int4`
- Expected filename: `Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm`
- Runtime: LiteRT-LM Android
- Current size estimate in the application contract: approximately 932,000,000 bytes. This is an estimate, not a verified artifact size.
- Maximum accepted model size in the Android import/trust boundary: 1,500,000,000 bytes.

The exact model artifact, its upstream origin, redistribution license, version, byte length and SHA-256 must be confirmed before publishing a release asset. No placeholder checksum or unverified model is acceptable.

## Planned delivery flow

1. Publish the exact, license-cleared model binary and its signed integrity manifest as separate assets in a versioned GitHub Release.
2. Keep only release metadata, expected asset identity and publisher trust configuration in the application source.
3. On an explicit user action, the Android app downloads the asset over HTTPS into an app-private staging file. The UI must show progress, support cancellation and recover safely from interrupted downloads.
4. Do not expose a partial file as an installed model. Verify the exact filename, bounded size, SHA-256 and publisher signature before atomically promoting the staged file and metadata into the installed model directory.
5. Re-check installed artifact integrity before loading it into LiteRT-LM. Fail closed on missing metadata, mismatched digest/signature, unsupported model/runtime compatibility or failed device preflight.
6. Once installed and loaded, inference must work without network access. Model download is the only network-dependent part of this flow.

## Storage and device safeguards

- Check available app-private storage before download. The required free space must account for the complete download, temporary staging and safe replacement of an existing model; the current 3 GB preflight is provisional and must be validated against the final artifact.
- Keep the existing conservative ARM64, RAM and low-memory checks provisional until real supported-device testing establishes the minimum.
- Never delete a previously verified model until the replacement has fully downloaded and passed verification.
- Do not silently download a large model on first launch or over mobile data.
- Do not claim offline inference is available until a real Android device has loaded the exact release artifact and generated a grounded answer with all network interfaces disabled.

## Release and acceptance gates

- Verify the upstream model source and redistribution license.
- Verify model/runtime compatibility with the pinned LiteRT-LM Android dependency.
- Produce the real model artifact and independently calculate its SHA-256 and byte length.
- Sign the integrity manifest with a publisher key whose public key is pinned in the app; never trust a key supplied only by the downloaded package.
- Publish the release assets and test a clean install, interrupted download, cancellation, low-storage rejection, corrupted asset rejection, replacement rollback and offline inference.
- Preserve Android application ID `com.burteks.ai` and the educational/simulation-only product boundary.

## Current status

This document records the approved distribution architecture only. The actual model binary has not been added or published, and the GitHub Release download flow, publisher signature provisioning and real-device offline inference are not yet complete or verified. No interim APK/ZIP is delivered.
