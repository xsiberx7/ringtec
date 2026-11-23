# Stage 566 — Android OAuth engel analizi ve kabul kapısı

## Bulgular
- Android uygulaması WebView içinde `https://appassets.androidplatform.net/assets/www/app/index.html` kullanıyor.
- Mevcut WebView URL yönlendirme politikası yalnızca güvenilir uygulama asset origin'ine izin veriyor; harici HTTPS OAuth sağlayıcı URL'sini WebView içinde açmak veya uygun güvenli tarayıcı akışıyla yönetmek için özel bir akış gerekir.
- Supabase web OAuth dönüş adresi uygulama HTTPS sayfası varsayımı taşıyor; Android asset origin/deep link dönüşü ve PKCE token değişimi henüz tasarlanıp doğrulanmadı.
- Google OAuth embedded WebView kullanımı doğru çözüm değildir. Native Android için dış tarayıcı/Custom Tabs ve kontrollü app-link/deep-link callback tasarımı, OAuth state/PKCE ve callback doğrulaması gereklidir.

## Kabul kriterleri (implementasyon öncesi)
1. OAuth authorize işlemi yalnızca kullanıcı düğmesine basınca başlatılmalı.
2. Google giriş sayfası güvenli dış tarayıcı/Custom Tabs'ta açılmalı; Google sayfası WebView içine gömülmemeli.
3. Dönüş URI'si uygulama adına kayıtlı, doğrulanmış App Link veya benzersiz scheme ile karşılanmalı; state ve PKCE doğrulaması yapılmalı.
4. OAuth token/secret loglanmamalı, JS köprülerine geniş erişim verilmemeli; callback URI başka uygulama tarafından ele geçirilmeye karşı korunmalı.
5. E-posta girişi, Google OAuth iptali, başarısız callback, mevcut oturum ve oturum kapatma regresyonları.
6. Gerçek Supabase test projesinde iki ayrı Google test hesabı ve Android cihaz/ emülatör doğrulaması.

## Bu aşamada
- Android OAuth implementasyonu aceleyle WebView'e eklenmedi; güvenli callback tasarımı olmadan OAuth URL'sini açmak ya da token'ı uygulama içine taşımak risklidir.
- PR #2'de web-flow hazırlığı ve provider profile migration bulunur. Migration gerçek Supabase üzerinde uygulanmamıştır.
- CI test ve Android cihaz kabulü pending.
- Ara APK/ZIP teslim edilmez.

## Sıradaki hedef
OAuth Android callback tasarımı için resmi Supabase Android/Auth SDK akışı ve Android App Links yapılandırmasını araştırıp uygulanabilir bir mimari karar belgesi oluşturmak; ardından test edilebilir bir Android bridge/intent implementasyonu.
