# Stage 581 — Emülatör başlangıç kararlılığı

## Kanıta dayalı teşhis
- Stage 580 Android run: `45215774497`, commit `e57c4f921a91d852c1baaf26a1db019fd024bab2`.
- Node ve Android debug/release derleme adımları başarılı tamamlandı.
- Emulator runner logunda ilk yaklaşık 10 dakika boyunca `adb: device offline` tekrarlandı.
- Emülatör ancak yaklaşık 609 saniyede `sys.boot_completed=1` durumuna geldi; hemen ardından animasyon ayarlarını değiştiren ADB komutu `Broken pipe` ile başarısız oldu ve emülatör adımı exit code 224 ile sonlandı.
- JUnit özetinde 38 testcase ve sıfır failure/error görünmesi tek başına instrumentation testinin çalıştığını kanıtlamaz; emülatör adımı başarısız olduğundan WebView DOM-storage kabulü BEKLEMEDE.

## Değişiklik
- Android emulator runner için boot timeout 600 saniyeden 900 saniyeye çıkarıldı.
- Emülatör başlatma adımına 45 dakikalık açık timeout eklendi; Android job toplam timeout'u 60 dakika olarak korunur.
- Runner'ın açılıştan sonra ek ADB animasyon ayar komutunu çalıştırıp bağlantıyı bozması ihtimalini ortadan kaldırmak için `disable-animations: false` ayarlandı. Animasyon kapatma kabul kriteri değildir.
- Test komutu ve Android API 35 / Google APIs / x86_64 hedefi değiştirilmedi.

## Kabul durumu
**BEKLEMEDE.** Bu commit yalnızca CI yapılandırmasını günceller. Yeni Actions run tamamlanmadan emülatör veya WebView testi PASS ilan edilmez. Kabul için:
1. Emulator runner başarıyla boot tamamlamalı.
2. `connectedDebugAndroidTest` exit code 0 ile bitmeli.
3. JUnit raporunda `localStorageSurvivesWebViewInstanceRecreationForSameOrigin` testi bulunmalı ve başarısız olmamalı.
4. APK içerik doğrulaması ayrıca başarılı olmalı.
5. Fiziksel Android cihaz kabulü ayrı kalır.

## Sıradaki aşama
Yeni Stage 581 Actions run'ını kontrol et; gerçek emülatör / ADB hatası devam ederse runner logları ve test artifact'leri üzerinden teşhis et.

## İlk yeniden doğrulama
- Stage 581 workflow commit'i `4b2cdb6d4cd161fee9cba0f80e4f26231dd6d95e` için Actions run `45222269220` oluşturuldu.
- Son kontrolde Node kurulumu sürüyordu; test, Android build ve emülatör adımları henüz başlamamıştı. Sonuç BEKLEMEDE.
- Stage 572 PR #3 run `45220192040` aynı kontrolde Android emulator instrumentation adımında hâlâ sürüyordu; debug/release build ve önceki Node/CI iş akışları başarılıydı.
