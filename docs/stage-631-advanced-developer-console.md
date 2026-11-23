# Stage 631 — Gelişmiş Geliştirici ve Yönetim Paneli

- Stage 630 tabanına ayrı geliştirici oturumlu, veritabanı izin kontrollü OWNER/DEVELOPER/ADMIN yönetim paneli eklendi.
- Sistem özeti, 50'li sayfalı ve aramalı kullanıcı yönetimi, hesap askıya alma/yeniden etkinleştirme, OWNER tarafından rol atama/kaldırma, güvenlik bildirimleri ve denetim günlüğü eklendi.
- Yetkisi olmayan bölümler gizlenir ve ilgili RPC'ler istemciden çağrılmaz; asıl erişim denetimi her zaman veritabanındadır.
- Supabase migration ilk OWNER bootstrap yönergesiyle birlikte eklendi; gizli/service_role anahtarı uygulamaya konulmaz.
- Test sözleşmeleri, responsive stiller, checkbox tabanlı yetki ataması ve service worker precache kaydı eklendi.
- Android `versionCode` 73 / `versionName` 0.3.79-dev olarak güncellendi; Android smoke test ve APK CI sürüm beklentisi eşitlendi.
- Canlı Supabase migration/OWNER bootstrap, gerçek iki hesapla yetki testleri, test/CI ve Android WebView doğrulaması henüz yapılmadı.
- Gerçek fabrika operasyon kayıtları kapsam dışı kalır. Ara APK/ZIP teslim edilmez.
