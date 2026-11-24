# Stage 575 — MainActivity yeniden oluşturma sonrası DOM storage

## İnceleme
- Stage 574 dalı `stage-574-webview-dom-storage-instrumentation` üzerinde commit `261f417d7789272c8ea0924e0f21d0c9390bae0c` incelendi.
- Android Actions API, bu dal için workflow run döndürmedi. Workflow yalnızca main/master push/PR ve manuel tetikleme ile çalıştığından, dal commit'i için otomatik CI sonucu varsayılamaz.
- Stage 574 testi bağımsız WebView örneklerinin aynı origin localStorage alanını paylaştığını ölçüyordu; gerçek `MainActivity` Activity recreation akışını doğrudan sınamıyordu.

## Uygulama
- `android/app/src/androidTest/java/com/burteks/ai/MainActivityStorageRecreationTest.kt` eklendi.
- Test gerçek `MainActivity` örneğini başlatır ve üretimde kullanılan iki ayrı anahtara geçerli JSON biçimli örnek veri yazar:
  - `burteks-ai:academy-progress:v1`
  - `burteks-ai.knowledge.drafts.v1`
- `ActivityScenario.recreate()` ile Activity yeniden oluşturulur; yeni WebView üzerinden iki anahtarın içerikleri okunup işaretçi kimlikleri doğrulanır.
- Test verisi yalnızca instrumentation test uygulama verisinde kullanılır; gerçek kullanıcı kayıtları veya fabrika operasyon verileri içermez.

## Doğrulama durumu
- Test kodu ve bu aşama belgesi GitHub dalına kaydedildi.
- Bu çalışma ortamında Node, Gradle, Kotlin veya Android emülatör komutları çalıştırılmadı.
- Yeni instrumentation test henüz CI'da çalıştırılmadı; PASS olarak raporlanamaz.
- Process-death, normal force-stop/relaunch, uygulama güncellemesi ve fiziksel cihaz doğrulamaları hâlâ ayrı kabul testleridir.

## Sonraki aşama
Stage 576 — Android emülatör testinin CI'da gerçekten tetiklenmesini sağla ve instrumentation sonuçlarını incele; başarısız test veya derleme hatası varsa düzelt. CI kanıtı oluşmadan Android DOM storage kabulünü tamamlandı sayma.

Ara APK/ZIP veya indirilebilir ara dosya teslim edilmez.
