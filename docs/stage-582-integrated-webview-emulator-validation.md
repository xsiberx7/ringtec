# Stage 582 — Bütünleşik WebView kalıcılık ve emülatör CI doğrulaması

## Neden ayrı bir bütünleştirme aşaması?
Stage 581 dalı, Stage 580'in sonradan eklenen 13 commit'inden önceki da6af227 noktasından oluşturulmuştu. Bu nedenle Stage 581'in ilk CI koşusu, Stage 579/580 test iyileştirmelerini içermiyordu. Stage 582, Stage 580 dalının güncel ucu 49203682f3883f77b82311ad5f42fa19fc7eeb1f üzerinden açıldı ve son test kodunu koruyarak emülatör CI iyileştirmesini ekler.

## Dahil edilen WebView instrumentation
- İlk WebView localStorage yazma callback'i tamamlandıktan sonra WebStorage.getInstance().flush() çağrılır.
- İlk WebView'in location.origin değeri tam olarak https://burteks-stage574.test olarak doğrulanır.
- İkinci WebView aynı HTTPS origin altında açılır; tek assertion origin'in aynı kaldığını ve localStorage değerinin korunduğunu doğrular.
- Node contract testleri flush sıralamasını ve iki origin kontrolünü doğrular.
- Bu test yalnızca WebView instance recreation kapsamındadır; Android uygulama sürecinin öldürülüp yeniden başlatıldığını kanıtlamaz.

## Emülatör CI değişikliği
- Emülatör boot timeout 600 saniyeden 900 saniyeye çıkarıldı.
- Emulator adımına 45 dakika timeout eklendi.
- Runner'ın açılıştan sonra ek ADB animasyon ayarı komutu çalıştırması engellendi (disable-animations: false); animasyon kapatma kabul kriteri değildir.
- Android job toplam timeout'u 60 dakika olarak korunur.
- API 35 / Google APIs / x86_64 ve gradle -p android connectedDebugAndroidTest komutu korunur.

## Kabul durumu
**BEKLEMEDE.** Yapılandırma ve kaynak testlerinin varlığı runtime PASS değildir. Kabul için:
1. Stage 582 Actions run başarılı tamamlanmalı.
2. connectedDebugAndroidTest exit code 0 olmalı.
3. JUnit raporunda localStorageSurvivesWebViewInstanceRecreationForSameOrigin testi görünmeli ve başarısız olmamalı.
4. APK içerik doğrulaması ayrıca başarılı olmalı.
5. Fiziksel Android cihaz kabulü ayrı olarak tamamlanmalı.

## Süreç yeniden başlatma sınırı
Test, aynı uygulama süreci içinde iki WebView örneğini sırayla oluşturur. Process kill / force-stop / cold launch testi değildir. Gerçek süreç yeniden başlatma kabulü ayrı bir test düzeneği gerektirir.

## Ek contract kapsamı
- Node contract testine Android job 60 dakika sınırını, emülatör adımı 45 dakika sınırını, 900 saniye boot timeout değerini ve post-boot animasyon ayarı komutunun kapalı olduğunu doğrulayan assertion eklendi.
- Bu assertion workflow metin yapılandırmasını doğrular; emülatörün gerçekten boot edebildiğinin kanıtı değildir.
