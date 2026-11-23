# Stage 575 — Aşama dallarında Android CI tetikleme

## Amaç
Stage 574'te eklenen gerçek WebView instrumentation testinin yalnızca main/master'a merge edilince değil, geliştirme aşama dalına commit atıldığında da Android CI tarafından çalıştırılmasını sağlamak.

## Değişiklikler
- `.github/workflows/android.yml` push tetikleyicisine `stage-*` dal deseni eklendi. main/master tetikleyicileri korundu.
- Pull request hedef dalları main/master olarak kaldı; aşama dalı push'ları doğrudan doğrulama başlatır.
- Workflow için en az ayrıcalık ilkesiyle `permissions: contents: read` tanımlandı.
- Android job zaman aşımı 60 dakika olarak sınırlandı; mevcut Node testleri, Gradle debug/release derlemeleri, emülatör instrumentation ve APK içerik doğrulaması aynen korunuyor.
- Android wrapper contract testine stage push trigger, PR hedefleri, read-only izin, Node/Gradle/emülatör adımları ve timeout için assertion eklendi.

## Doğrulama
- Workflow değişikliği GitHub'dan tekrar okunarak `stage-*`, `contents: read` ve 60 dakika ayarları doğrulandı.
- Contract test kaynağına CI tetikleme assertion'ı eklendi.
- Bu oturumda Node test komutu veya Gradle/Android build/emülatör çalıştırılmadı.
- CI workflow run sorgusu mevcut araçta PR tetiklemeli kayıtlarla sınırlı; stage push run'ının gerçek sonucu ayrıca GitHub Actions arayüzünden veya genel run listesi erişimiyle doğrulanmalıdır.
- Sonuç: **BEKLEMEDE**. Workflow yapılandırması değişti; otomatik run'ın PASS olduğu iddia edilmiyor.

## Risk / not
Workflow her `stage-*` push'ında tam Android pipeline'ını çalıştırır; bu emulator dahil zaman ve runner tüketir. Bu, ara geliştirme doğrulaması için bilinçli tercihtir. Secrets eksikse mevcut Gradle imzalama davranışı release çıktısını unsigned bırakabilir; final dağıtım kabulü değildir.

## Sonraki aşama
Stage 576 — Node/Gradle test komutlarını gerçekten çalıştırabilecek yürütme ortamı veya GitHub Actions run kanıtı edin; ilk CI hatalarını loglara göre düzelt. Workflow tetikleme kodu tek başına test başarısı değildir.
