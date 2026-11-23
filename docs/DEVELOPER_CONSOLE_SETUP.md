# BURTEKS-AI Geliştirici Paneli — Güvenli Kurulum

## 1. Ön koşul
- Supabase Auth Email sağlayıcısı etkin olmalı ve sistem sahibi hesabının e-postası doğrulanmalı.
- Önce `20261123000100_secure_learning_chat.sql`, ardından `20261123000200_developer_admin_console.sql` migration dosyasını Supabase SQL Editor'de çalıştırın.
- Uygulamanın `src/app/chat-config.js` dosyasında yalnızca HTTPS Project URL ve `sb_publishable_...` public anahtarı yapılandırılmış olmalı. Secret/service_role anahtarını istemciye koymayın.

## 2. İlk OWNER hesabı
1. Sistemin sahibi olacak kişi normal BURTEKS-AI hesabını oluşturup e-posta doğrulamasını tamamlasın.
2. Supabase SQL Editor'de ikinci migration dosyasının sonundaki OWNER bootstrap sorgusunu kopyalayın.
3. `OWNER_EMAIL@example.com` değerini doğrulanmış hesap e-postasıyla değiştirip çalıştırın.
4. Uygulamada `#developer` ekranını açıp aynı hesapla giriş yapın.

OWNER rolü yalnızca bu ilk kurulum adımıyla atanır. Panelden yeni OWNER üretilemez veya mevcut OWNER silinemez. Yeni DEVELOPER/ADMIN hesaplarını yalnızca OWNER atayabilir.

## 3. Yetki modeli
- `OWNER`: tüm geliştirici izinleri; kullanıcı/rol yönetimi, güvenlik bildirimleri ve sistem özeti.
- `DEVELOPER`: OWNER tarafından seçilen izinler.
- `ADMIN`: OWNER tarafından seçilen izinler.
- İzinler: `system.read`, `users.read`, `users.manage`, `admins.manage`, `moderation.read`, `moderation.manage`.
- Her ayrıcalıklı işlem SECURITY DEFINER RPC içinde `auth.uid()` ve etkin rol/izinlerle doğrulanır. İstemci tarafında rol saklamak yetki sağlamaz.
- Kullanıcı askıya alma/yeniden etkinleştirme, rol atama/kaldırma ve bildirim durum değişiklikleri denetim kaydına yazılır.
- Bildirim listesi mesaj içeriğini göstermez; yalnızca rapor metaverisini gösterir.

## 4. Sınırlar ve doğrulama
- Sohbet/rapor yönetimi yalnızca migration uygulanmış Supabase projesinde çalışır.
- Teknik içerik taslakları ve Akademi ilerlemesi mevcut yerel depolama modelinde kalır; bu panel gerçek fabrika operasyonlarını yönetmez.
- Migration uygulandıktan sonra iki yetkili/normal hesapla giriş, yetkisiz RPC reddi, rol atama, kullanıcı askıya alma/geri açma, audit kayıtları ve bildirim akışları doğrulanmalıdır.
- Android WebView ve fiziksel cihaz kabulü ayrıca yapılmalıdır.
