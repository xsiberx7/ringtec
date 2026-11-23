# BURTEKS-AI — Geliştirici ve Yönetim Paneli

## Güvenli kurulum
1. Supabase Auth e-posta sağlayıcısını etkinleştirin.
2. `20261123000100_secure_learning_chat.sql` ve ardından `20261124000100_developer_admin_console.sql` migration dosyalarını Supabase SQL Editor'de uygulayın.
3. `src/app/chat-config.js` içinde yalnızca HTTPS Supabase Project URL ve `sb_publishable_...` anahtarı bulunsun. `service_role` veya secret anahtar istemciye kesinlikle eklenmez.
4. Sistem sahibi hesabını normal kayıt ekranından oluşturup e-posta doğrulamasını tamamlayın.
5. Migration sonundaki OWNER bootstrap sorgusunda `OWNER_EMAIL@example.com` yerine doğrulanmış sistem sahibi e-postasını yazıp SQL Editor'de çalıştırın.
6. Uygulamada `#developer` ekranını açın ve ayrı geliştirici oturumuyla giriş yapın.

Geliştirici paneli oturumu uygulamanın normal kullanıcı oturumundan ayrı bir Supabase storage key kullanır. Bu nedenle geliştirici hesabıyla giriş yapmak normal kullanıcı oturumunu değiştirmez.

## Yetki modeli
- `OWNER`: tüm izinler; yeni DEVELOPER/ADMIN atama ve erişim kaldırma.
- `DEVELOPER` / `ADMIN`: OWNER tarafından izin listesiyle sınırlandırılır.
- İzinler: `system.read`, `users.read`, `users.manage`, `moderation.read`, `moderation.manage`; `admins.manage` OWNER rolüne ayrılmıştır.
- Yetkiler formda ayrı onay kutularıyla seçilir; boş veya desteklenmeyen izin listeleri veritabanında reddedilir.
- Her ayrıcalıklı RPC çağrısı veritabanında `auth.uid()` ve etkin rol/izin ile kontrol edilir. UI'da bir alanı gizlemek tek başına güvenlik kontrolü değildir.
- Kullanıcı listesi 50'li sayfalarla yüklenir; yüklenen kayıtlar e-posta/kullanıcı adı/UUID üzerinden filtrelenebilir.
- Hesap askıya alma/yeniden etkinleştirme, yönetici rolü atama/kaldırma ve bildirim güncellemeleri denetim kaydına yazılır.
- Güvenlik bildirimlerinde mesaj gövdesi açılmaz; yalnızca rapor metaverisi ve sebep gösterilir.

## İşlevler
- Sistem özeti: kayıtlı/etkin hesap, yönetici sayısı ve bekleyen güvenlik bildirimi.
- Kullanıcı yönetimi: listeleme, arama, sayfalama, yetkili askıya alma ve geri açma.
- Rol yönetimi: yalnızca OWNER yeni DEVELOPER/ADMIN atar veya erişim kaldırır; OWNER rolü panelden devredilemez.
- Moderasyon: bildirimleri inceleme ve çözüldü olarak işaretleme.
- Denetim kaydı: yönetici işlemlerini zaman ve aktör/hedef bilgisiyle görüntüleme.
- Yetki bazlı ekran bölümleri: hesabın izni olmayan veriler için RPC çağrısı yapılmaz.

## Kapsam ve doğrulama
Panel gerçek fabrika stok, sipariş, üretim, kalite, bakım, kapasite veya personel operasyon kayıtları oluşturmaz. Teknik eğitim, referans ve teorik simülasyon kapsamı değişmez.
Migration henüz canlı Supabase projesine uygulanmış sayılmaz. OWNER bootstrap, iki hesaplı yetki reddi/kabulü, migration yürütme, Node testleri, CI ve Android WebView doğrulaması ayrıca yapılmalıdır.
