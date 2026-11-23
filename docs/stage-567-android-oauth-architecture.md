# Stage 567 — Android OAuth mimari kararı

## Resmî kaynak incelemesi
- Supabase Kotlin SDK, Android deeplink callback yönetimi, Auth PKCE ve Custom Tabs/external browser seçimi sağlayan yerel akış tarif ediyor.
- Android App Links, doğrulanmış alan adı + Digital Asset Links (assetlinks.json) ile link yönlendirmesini uygulama sahipliğiyle doğrulamayı destekler.
- Supabase JS PKCE web akışında code verifier başlangıç ortamında saklanır; OAuth callback'i farklı browser/WebView context'ine taşımak bu verifier erişimini bozabilir.

## Mimari kararı
1. Android OAuth'u yalnızca JS Web OAuth redirect'ine dayandırmayacağız. Web callback'in Android WebView'e aktarılması ve PKCE verifier bağlamı tutarsızlığı risklidir.
2. Android için ayrı, native Auth adaptörü araştırma/implementasyon yolu: resmi Supabase Kotlin SDK Auth, PKCE, Custom Tabs (veya SDK'nın external-browser varsayılanı), Android URI callback.
3. Uygulama callback URI'si Manifest'te yalnızca beklenen scheme/host/path ile eşleşecek; OAuth state, tek kullanımlık code, PKCE, callback idempotency ve intent validation uygulanacak.
4. WebView sohbet modülüyle oturum paylaşımı ayrı güvenlik tasarımı gerektirir: bearer token JS bridge üzerinden genel/serbest erişimli biçimde yayımlanmayacak; token taşımak gerekiyorsa dar kapsamlı, origin ve çağrı doğrulamalı, yalnızca gereken API'lere erişen bir bridge tasarlanacak. Aksi durumda sohbet API katmanı native'e taşınma seçeneği değerlendirilecek.
5. Supabase SDK versiyonu, Kotlin/Gradle uyumu, minSdk 24 ve mevcut build bağımlılıkları CI üzerinde doğrulanmadan sabitlenmeyecek.

## Test planı
- Manifest intent filter / callback URI parsing statik testleri.
- State mismatch, eksik code, iptal, tekrar callback, yanlış URI, mevcut session ve logout senaryoları.
- Google OAuth gerçek provider testleri yalnızca test Supabase projesi ve test hesaplarıyla.
- Token ve OAuth parametreleri log/analytics/file export'a girmemeli.
- Cihazda external browser/Custom Tabs geri dönüş, ekran/Activity yeniden oluşturma ve Android 11/target API uyumluluğu.

## Sonuç
- Mimari yön kararı ve test gereksinimleri belgelendi; native SDK/bridge kodu henüz eklenmedi.
- CI/Android/device kabulü beklemede. Ara APK/ZIP yok.

## Kaynaklar
- Supabase Kotlin SDK initializing/Auth deeplink: https://supabase.com/docs/reference/kotlin/initializing
- Supabase PKCE: https://supabase.com/docs/guides/auth/sessions/pkce-flow
- Android App Links: https://developer.android.com/training/app-links/about
