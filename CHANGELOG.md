## Stage 645 — Catalog query contract

- Added bounded query validation/normalization helper for future TEXORA catalog searches.
- Added contract documentation and test checklist.
- No live database deployment or search execution performed.


## Stage 646 — catalog result envelope
- Added standardized result envelope helper for educational catalog search.
- Added documentation and contract checklist.
- No live database deployment performed.


## Stage 647 — source reference metadata
- Added educational source-reference metadata schema and contract documentation.
- No source retrieval, verification, or live deployment.


## Stage 648 — knowledge/source linkage
- Added constrained metadata links between educational subjects and Stage 647 source references.
- Added role, locator override, duplicate prevention, and source deletion restriction.
- No source ingestion, verification claim, or live deployment.


## Stage 649 — scoped source validation review
- Added review status and scope records for source references and optional knowledge/source links.
- Preserved review history and explicit review timestamps.
- No automatic fact-checking, external retrieval, or live deployment.


## Stage 650 — evidence assessment and source comparison
- Added scoped qualitative support/currency assessments and human-recorded source comparisons.
- Preserved assessment history and constrained source-pair relationships.
- No automatic truth scoring, external retrieval, or live deployment.


## Stage 651 — knowledge quality rubric
- Added versioned five-dimension, human-entered quality assessment records.
- Preserved rubric version, rationale, review state, timestamp and assessment history.
- No automatic weighted score, truth guarantee, or live deployment.


## Stage 652 — knowledge quality report contract
- Added report snapshots linked to quality assessments and categorized findings with severity and workflow states.
- Added resolution timestamp invariants and history-preserving references.
- No dashboard implementation, automatic finding generation, or live deployment.


## Stage 653 — quality report read API
- Added bounded, read-only server-side quality report listing with subject/status/severity filters and paginated findings.
- Restricted function execution to service_role and preserved total counts for empty pages.
- Server-side user authorization and live deployment remain required; no dashboard implementation claimed.


## Stage 654 — quality report detail API
- Added a read-only detail endpoint returning report metadata, linked subject, five rubric dimensions, finding workflow counts and severity-ordered findings.
- Unknown report identifiers return a versioned not-found envelope; execution is restricted to service_role.
- User-facing Android detail screen and live deployment remain future work.


## Stage 655 — quality API response contract
- Added a shared app-side response envelope validator and stable error-code mapping for TEXORA quality-report API responses.
- Added explicit idle/loading/error/empty/not-found/ready UI state classification and automated Node tests.
- No network client, authentication bypass, service credential, Android screen, or live deployment was added.


## Stage 656 — migration and integration reconciliation
- Re-sequenced two duplicate-version Supabase migrations while preserving dependency order and SQL function bodies.
- Added a regression test that enforces unique 14-digit migration version prefixes.
- Documented the staged PR dependency chain and required pre-deployment validation gates.
- No live database changes or production deployment.


## Stage 657 — migration and query guard tests
- Corrected the migration filename uniqueness test's digit matcher and added an empty-directory guard.
- Made TEXORA catalog query validation deterministic for explicit NULL pagination and sort inputs.
- Added static regression coverage for null-safe normalization and client-role execution revocation.
- Reviewed the timestamped migration set and key TEXORA RLS, grants, and foreign-key dependencies; database replay and runtime tests remain pending.


## Stage 658 — Supabase migration PostgreSQL CI
- Added a disposable PostgreSQL compatibility bootstrap for the Supabase auth/realtime interfaces used by the migration set.
- Added a runner that applies every timestamp-ordered Supabase migration twice, then checks TEXORA table RLS and API execute grants.
- Extended PostgreSQL CI path filters and the job to run the current `supabase/migrations` set as well as legacy backend migrations.
- Added static CI wiring tests. Actual PostgreSQL execution is delegated to the configured GitHub Actions job and is not claimed as passed here.

## Stage 659 — Supabase migration CI contract correction
- Corrected the static CI contract test to match the runner's explicit two-pass migration loop.
- Added checks for deterministic ordering, non-empty migration counting and the full security assertion surface.
- GitHub Actions confirmed JavaScript tests and the legacy PostgreSQL smoke test passed; Supabase replay exposed an invalid SQL table-comment statement, now addressed in Stage 660.

## Stage 660 — PostgreSQL table comment syntax correction
- Replaced the unsupported multi-table `COMMENT ON TABLES` statement with two valid singular `COMMENT ON TABLE` statements.
- Added a Node regression test that rejects plural syntax and requires both singular table comments.
- The corrected Supabase migration replay and second-pass idempotency checks remain pending GitHub Actions execution.
- No hosted Supabase resource or production database was modified.

## Stage 661 — migration comment syntax sweep
- Corrected the second invalid plural `COMMENT ON TABLES` statement found by the PostgreSQL replay.
- Expanded the static regression test to scan every Supabase migration for this invalid syntax, rather than checking only one migration.
- PostgreSQL replay must pass both ordered migration passes and the RLS/grant assertions before this change is considered validated.
- No live database deployment or interim package delivery.

## Stage 660–661 — PostgreSQL migration syntax sweep
- Supabase migration dosyalarının tamamında geçersiz çoğul `COMMENT ON TABLES` sözdizimini engelleyen regresyon denetimi eklendi.
- PostgreSQL CI run #179, JavaScript testleri, legacy PostgreSQL smoke test, iki geçişli Supabase migration replay ve TEXORA RLS/grant assertions ile başarılı oldu.
- No live database deployment or interim package delivery.

## Stage 662 — TEXORA AI marka ve paket metadatası
- README başlığı ve ürün tanımı TEXORA AI adıyla eşitlendi; Android sürüm bilgileri gerçek Gradle metadata değerleriyle düzeltildi (0.3.78-dev / versionCode 72).
- Node proje paket adı `texora-ai` olarak güncellendi; Android Gradle root project adı TEXORA AI yapıldı.
- Android launcher adı zaten TEXORA AI idi; doğrulandı.
- Android applicationId/namespace `com.burteks.ai` ve eski release-secret environment variable anahtarları mevcut kurulum/CI uyumluluğu için korundu; bunlar görünen ürün adı değil teknik entegrasyon kimlikleridir.
- GitHub depo slug'ı bu entegrasyonun sunduğu repository-rename işlemiyle değiştirilemiyor; mevcut depo adresi korunuyor.
- Stage 661 Supabase PostgreSQL migration replay, ikinci tekrar oynatma, JavaScript testleri ve RLS/grant assertions GitHub Actions run #179 üzerinde başarılı.
- No live database deployment or interim package delivery.


## Stage 663 — CI evidence reconciliation
- Stage 662 PostgreSQL CI run #186 tamamlandı ve başarılı oldu: JavaScript testleri, legacy PostgreSQL smoke test, iki geçişli Supabase migration replay ve TEXORA RLS/grant assertions.
- PR #35 doğrulama kaydı bu kesin sonuçla güncellendi.
- Android debug/release APK derlemesi ve fiziksel cihaz kabul testleri henüz bu aşamada çalıştırılmış veya doğrulanmış sayılmıyor.
- No hosted database deployment and no interim APK/ZIP delivery.


## Stage 664 — Geliştirici ve telif bilgileri
- Uygulama altbilgisine “Geliştirici: Abdurrahman Çiftçi” bilgisi eklendi.
- Uygulama altbilgisine “© 2026 Abdurrahman Çiftçi. Tüm hakları saklıdır.” telif bildirimi eklendi.
- HTML author/copyright metadata ve README proje künyesi aynı bilgilerle güncellendi.
- Değişiklikler Android WebView içine kopyalanan `src/app` varlıkları üzerinden uygulamada görünür; Android derlemesi henüz bu aşamada doğrulanmadı.


## Stage 665 — Uygulama içi Hakkında ekranı
- Altbilgideki Hakkında bağlantısı eklendi; bağlantı yeni bir alt gezinme öğesi oluşturmadan uygulama içi Hakkında ekranını açar.
- Hakkında ekranı ürün adını, yapılandırmadan okunan sürümü, geliştirici/telif bilgisini ve uygulamanın eğitim-simülasyon kapsamını gösterir.
- Canlı fabrika operasyonları ve gerçek işletme kayıtlarının kapsam dışı olduğu açıkça belirtildi.
- Rota, ekran içeriği ve uygulama künyesi için statik regresyon testi eklendi.
- Android derlemesi ve cihaz doğrulaması bu aşamada çalıştırılmış sayılmaz; canlı servis veya veritabanı dağıtımı yapılmadı.


## Stage 666 — Ekran başlığı ve erişilebilir gezinme
- Her uygulama rotası için anlamlı tarayıcı/WebView başlığı eklendi; ekran değiştikçe başlık güncellenir.
- Ana içerik landmark'ına ekran adı verildi; ekran değişimlerinde yardımcı teknolojiler için bağlam daha anlaşılır hâle getirildi.
- Hakkında ekranı ve diğer rotalar için başlık/erişilebilirlik regresyon testi eklendi.
- Uygulama kimliği, veri modeli ve canlı servisler değiştirilmedi.


## Stage 667 — Android WebView kimlik ve Hakkında regresyonu
- Android açılış smoke testi eski BURTEKS-AI ürün başlığı beklentisinden TEXORA AI markasına güncellendi.
- Android ekran testlerine Hakkında rotası eklendi; geliştirici/telif metni, sayfa başlığı ve erişilebilir ana içerik etiketi doğrulanır.
- Hakkında rotasının alt gezinmede yeni bir sekme oluşturmadan açıldığı Android testinde doğrulanır.
- Android CI iş akışı tüm pull request hedef dallarında çalışacak şekilde genişletildi; geliştirme dalına açılan PR'lar da Android derleme ve emülatör kontrollerinden geçebilir.
- Bu aşamada CI sonucu henüz doğrulanmadı; APK üretildiği veya cihaz testinin geçtiği iddia edilmez.


## Stage 668 — Android WebView yerel veri kalıcılığı testi
- Android enstrümantasyon testine uygulama içindeki WebView yeniden yüklendiğinde Akademi ders ilerlemesinin korunması kontrolü eklendi.
- Aynı testte Teknik Bilgi Merkezi kaynak taslağının WebView yeniden yüklemesinden sonra tekrar görünmesi doğrulanır.
- Testler uygulamanın mevcut yerel depolama anahtarlarını ve kullanıcı verisini kullanır; yeni veri sunucusu veya canlı işletme entegrasyonu eklenmedi.
- Test, Android emülatör CI tamamlanmadan başarılı kabul edilmez; fiziksel cihaz testi ayrıca gereklidir.


## Stage 669 — Android kalıcılık test verisi izolasyonu
- WebView yeniden yükleme testindeki yerel kaynak kimliği her test çalıştırmasında benzersiz üretilir; önceki emülatör test çalıştırmalarından kalan kayıtlarla çakışmaz.
- Değişiklik yalnızca Android enstrümantasyon test verisini etkiler; kullanıcı verisi veya uygulama depolama anahtarları değiştirilmez.


## Stage 672 — Android emülatör CI zaman aşımı koruması
- Android CI işine 45 dakikalık üst süre eklendi.
- `adb wait-for-device` 5 dakika ve `connectedDebugAndroidTest` 25 dakika ile sınırlandı; emülatör/Gradle kilitlenmelerinin süresiz sürmesi önlenir.
- Hata tanı adımı başarısız işte ADB, boot durumu, logcat ve Android test raporlarını toplamayı sürdürür.
- Bu değişiklik bir CI dayanıklılığı iyileştirmesidir; test başarısı, APK doğrulaması veya fiziksel cihaz kabulü olarak yorumlanmamalıdır.


## Stage 673 — Android WebView reload test synchronization
- Replaced the fixed 1.2-second post-reload delay in the Android persistence instrumentation test with bounded polling for the expected restored state.
- Polling runs every 100 ms and stops on success or after 18 seconds; the outer instrumentation latch remains bounded.
- This reduces emulator timing flakiness but does not itself prove persistence; the new Android CI run must pass.


## Stage 674 — Android emulator CI recovery
- Investigated Android CI run #1879: Node tests and debug/release APK builds passed, while the emulator stage failed after the ADB transport remained offline during the slow cold boot.
- Increased the emulator cold-boot allowance to 900 seconds and allocated four CPU cores.
- Added bounded ADB offline-transport reconnection and a system-boot readiness check before instrumentation tests.
- Fixed the failure-diagnostics shell grouping and targeted logcat collection to the emulator serial.
- Added Node contract tests for emulator recovery and workflow diagnostics. The new commit's CI result is pending; emulator tests are not claimed as passed.
- Physical-device acceptance and final signing/release validation remain outstanding. No interim APK/ZIP is delivered.


## Stage 675 — Android emulator runner POSIX shell fix
- Android CI run #2149 showed that the emulator booted successfully and reported sys.boot_completed=1 after approximately 539 seconds. Instrumentation never started: the emulator-runner executes its script with /usr/bin/sh, where Bash-specific set -o pipefail is invalid.
- Replaced the Bash-only shell setup with POSIX-compatible set -eu and sh -c.
- Added a Node contract test that rejects Bash-only pipefail usage in the emulator-runner script.
- Stage 675 CI is pending; emulator instrumentation and APK content verification are not claimed as passed.
- Physical-device acceptance and final release signing remain outstanding. No interim APK/ZIP is delivered.


## Stage 676 — Android Activity recreation persistence coverage
- Added an Android instrumentation scenario using `ActivityScenario.recreate()` to exercise a real Activity destruction/recreation cycle, beyond a WebView reload.
- The test saves Academy lesson progress and a Technical Knowledge source draft before recreation, then checks restored WebView navigation, the source draft and Academy progress afterward.
- Added Node CI contract tests that verify the Android save/restore hooks and both persistence assertions are present.
- The emulator instrumentation result is pending; this stage is not considered runtime-verified until Android CI passes.
- No live services or operational recordkeeping were introduced. Physical-device acceptance and final release signing remain outstanding. No interim APK/ZIP is delivered.


## Stage 677 — Offline cold start and process restart coverage
- Added Android instrumentation coverage that disables emulator Wi-Fi/mobile data and verifies the app shell opens from bundled local WebView assets.
- The test writes Academy progress and a Technical Knowledge source draft while offline, force-stops the app process, relaunches it offline, and verifies both records remain available.
- Network connectivity is re-enabled in a `finally` block to avoid leaving the emulator offline for subsequent tests.
- Added Node CI contract tests for the offline launch, force-stop/relaunch sequence and both persistence assertions.
- Runtime verification remains pending the current-head Android emulator job. Physical-device acceptance and final release signing remain outstanding. No interim APK/ZIP is delivered.


## Stage 679 — Offline model artifact pin and trust-boundary correction
- Pinned the LiteRT Community Qwen3-1.7B INT4 artifact identity in the Android application: filename, upstream revision, expected byte count and SHA-256.
- Updated the JavaScript offline-model descriptor to the exact app-pinned size of 977,184,032 bytes (about 932 MiB), replacing the earlier approximate byte estimate.
- Corrected distribution documentation to distinguish app-pinned SHA-256 integrity checking from a cryptographic signature issued by the upstream publisher.
- Added a Node contract test for model artifact identity, license metadata and Android LiteRT-LM dependency alignment.
- Independent upstream artifact re-hash, GitHub Release publication, automated download and real-device inference remain outstanding; no offline runtime success is claimed.
