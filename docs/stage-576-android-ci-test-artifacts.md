# Stage 576 — Android CI test raporlarının korunması

## Amaç
Stage 575 ile aşama dallarında etkinleştirilen Android CI çalıştırmalarında, Gradle/Android testleri hata verse veya sonraki adımlar başarısız olsa bile tanı raporlarının incelenebilir kalmasını sağlamak.

## Değişiklikler
- Android workflow'a `if: always()` koşullu rapor arşivleme adımı eklendi.
- Android Gradle raporları, bağlı Android instrumentation sonuçları ve Gradle test sonuçları `actions/upload-artifact@v4` ile saklanır.
- Artifact adı workflow run ID ve attempt numarasıyla benzersizleştirilir.
- Rapor bulunmaması uyarı olarak ele alınır; rapor yokluğu tek başına ikinci bir CI hatasına dönüştürülmez.
- Saklama süresi 7 günle sınırlandırıldı.
- Android wrapper contract testine rapor adımının her koşulda çalışması, artifact action sürümü, rapor yolları, missing-file davranışı ve saklama süresi için assertion eklendi.

## Doğrulama
- Workflow ve contract test dosyaları GitHub'dan tekrar okundu; eklenen adım ve assertion kaynakta mevcut.
- Bu oturumda Node, Gradle veya Android emulator komutları çalıştırılmadı.
- GitHub Actions genel push-run listesi mevcut entegrasyon araçlarında sunulmuyor; commit'e bağlı workflow sorgusu yalnızca PR tetiklemeli kayıtları döndürüyor ve boş sonuç verdi. Bu, workflow'un hiç çalışmadığını kanıtlamaz; başarılı olduğunu da kanıtlamaz.
- Sonuç: **BEKLEMEDE**. Kaynak değişiklikleri yapıldı; CI runtime kabulü henüz yok.

## Sınırlar
- Artifact arşivi yalnızca CI tarafından üretilmiş raporları saklar; testleri kendiliğinden çalıştırmaz.
- Node test çıktısı workflow loglarında kalır; Gradle/Android raporları artifact olarak saklanır.
- 7 günlük saklama, hata incelemesi için geçici teşhis penceresidir; uzun vadeli test geçmişi değildir.

## Sonraki aşama
Stage 577 — Workflow run/job/artifact kanıtı erişilebilir olduğunda raporları incele; Android WebView DOM storage instrumentation testinin gerçek emülatör sonucunu doğrula ve başarısızsa kök nedeni düzelt.
