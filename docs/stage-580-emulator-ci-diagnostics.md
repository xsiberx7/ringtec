# Stage 580 — Same-origin WebView persistence doğrulaması

## CI incelemesi
- Stage 578 run `45214666804` ve Stage 579 run `45215120863` son erişilebilir kontrollerde emülatör aşamasına ilerleyememiş / job durumu güncellenmemişti; tamamlanmış bir instrumentation sonucu ve JUnit artifact'i görünmüyordu.
- Stage 579 kaynak güncellemesiyle tetiklenen run `45215142526` beklemede kaldı. Bu run'dan PASS kanıtı elde edilmedi.
- Stage 580 ilk kaynak commit run `45215741501`, yeni commit nedeniyle concurrency politikasıyla iptal edildi. Bu iptal test hatası olarak yorumlanmaz.
- Son kaynak commit için run `45215774497` oluşturuldu; son kontrolde job başlangıç aşamasındaydı.

## Test değişikliği
- Instrumentation testinin ilk WebView callback'i artık yalnızca sabit bir metin döndürmüyor; localStorage yazımından sonra `location.origin` değerini döndürüyor.
- İlk origin'in tam olarak `https://burteks-stage574.test` olduğu assert ediliyor.
- İkinci WebView callback'i `location.origin + '|' + localStorage.getItem(key)` döndürüyor.
- Tek assertion hem origin'in aynı kaldığını hem de depolanan değerin korunduğunu doğruluyor.
- Önceki aşamada eklenen `WebStorage.getInstance().flush()` çağrısı, ilk WebView yok edilmeden önce korunuyor.
- Node contract testleri origin ve değer doğrulama ifadelerini kontrol edecek şekilde genişletildi.

## Kabul durumu
**BEKLEMEDE.** Kaynak/contract testleri runtime WebView doğrulamasının yerine geçmez. Kabul için son CI run'ında `connectedDebugAndroidTest` başarılı olmalı ve JUnit raporunda `localStorageSurvivesWebViewInstanceRecreationForSameOrigin` testcase'i görünmelidir. APK paket doğrulaması da başarılı tamamlanmalıdır.

## Sonraki aşama
Stage 581 — Stage 580 Actions run'ını yeniden kontrol et; instrumentation ve JUnit raporunu incele, gerçek bir hata varsa loga göre düzelt.
