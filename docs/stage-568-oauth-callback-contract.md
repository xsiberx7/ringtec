# Stage 568 — OAuth callback sözleşmesi prototipi

## Değişiklik
- Android JVM katmanına bağımsız `OAuthCallbackContract` parser prototipi eklendi.
- Parser, caller tarafından verilen tam callback URI ve beklenen state ile eşleşmeyi kontrol eder; duplicate query key, yanlış host/path, fragment, malformed URI, boş state, uzun code ve code+error birlikteliğini reddeder.
- Provider hata dönüşünü code olmadan state eşleşmesi ile ayırır.
- Unit test dosyası: `OAuthCallbackContractTest.kt` (testler CI'da çalıştırılmadı).

## Sınırlar
- Parser henüz Activity/Manifest'e bağlanmadı; callback scheme/host üretim kararı verilmedi.
- PKCE verifier üretimi, state'in güvenli saklanması/tek kullanımlık tüketimi, code exchange, token persistence, browser launcher ve SDK seçimi yok.
- Parser tek başına OAuth güvenlik kabulü veya entegrasyon anlamına gelmez.
- CI ve Android test kabulü pending; ara APK/ZIP teslim edilmez.

## Sıradaki hedef
Testleri çalıştırmak ve parser için query decoding/URI edge case statik incelemesi; ardından native SDK ve callback lifecycle kararlarını tamamlamak.
