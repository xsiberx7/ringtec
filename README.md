# BURTEKS AI ONE

**Tekstil Dünyasının Ortak Zekâsı — Eğitim, Teknik Bilgi, Hesaplama ve AI Platformu**

- Development version: **0.3.25-dev**
- Android application ID: `com.burteks.ai`
- Android versionCode: `20`

## Purpose

BURTEKS AI ONE is an Android-oriented textile learning and technical reference application for the full textile sector and its different professional disciplines. It combines educational lessons, technical glossary and references, engineering calculation candidates, competency learning paths, and a grounded AI technical-teacher architecture.

## Current capabilities

- Textile Academy courses and explanatory lessons.
- Device-local lesson completion tracking with separate JSON backup and restore.
- Textile glossary with candidate references and explicit DRAFT status.
- Technical knowledge drafts and source provenance validation.
- Formula Engine for textile unit conversions and theoretical calculation candidates.
- Competency framework and machine technical-reference learning structures.
- Offline web application shell and bundled Android WebView assets.
- Turkish user interface and mobile accessibility support.

## Important boundaries

- No live factory operations or machine control.
- No real stock, order, production, quality, maintenance or personnel record management.
- Factory-related topics are educational examples, technical references or simulations only.
- Glossary terms remain DRAFT until an authorised technical reviewer checks the full sources.
- No offline LLM is bundled or connected yet. Qwen3 1.7B LiteRT-LM INT4 is the current integration candidate; AI teacher integration remains gated by compatibility, memory, source-grounding and device acceptance tests.
- Academy progress and technical drafts remain on the device unless the user explicitly exports a backup. No cloud sync is implemented.

## Developer and copyright

- Developer: **Abdurrahman Çiftçi**.
- Copyright notice: **© 2026 Abdurrahman Çiftçi. All rights reserved** for the original software and original project content, to the extent owned by the rights holder.
- Third-party trademarks, standards, publications, source materials and referenced content remain the property of their respective rights holders and are used subject to their own terms.
- This attribution is not a trademark registration, copyright registration or legal determination of ownership.
- In-app details are available under **Hakkında ve telif bilgileri**.

## Android build

Requirements: Java 17, Android SDK 35 and Gradle 8.9.

From the repository root:

```bash
gradle -p android assembleDebug assembleRelease
```

The CI workflow validates both APK variants, application ID, version metadata, SDK levels and bundled assets. The release APK produced by CI is intentionally unsigned and is not a distributable final package.

## Project status

See [docs/PROJE_DURUMU.md](docs/PROJE_DURUMU.md) for the latest verified development stage, CI status and remaining acceptance work.

The project is not yet declared release-ready. Physical Android device acceptance, authorised technical-content review, final signing and release packaging remain outstanding.
