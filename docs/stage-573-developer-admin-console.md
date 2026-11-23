# Stage 573 — Güvenli Geliştirici Yönetim Paneli

- Ayrı `#developer` ekranı ve mobil uyumlu yönetim arayüzü eklendi.
- Mevcut Supabase Auth oturumu kullanılır; herkese açık geliştirici kaydı yoktur.
- `developer_admins` rol/izin tablosu, `developer_audit_log` denetim tablosu ve RLS kapalı doğrudan istemci erişimi migration ile tanımlandı.
- Kullanıcı listesi, hesap askıya alma/yeniden etkinleştirme, OWNER tarafından DEVELOPER/ADMIN atama ve sohbet güvenlik bildirimi durum yönetimi RPC üzerinden sağlandı.
- Yetkiler her işlemde veritabanında `auth.uid()` ile kontrol edilir; istemci rol bilgisi tek başına yetki kaynağı değildir.
- İlk OWNER hesabı, doğrulanmış Auth hesabına e-posta üzerinden manuel SQL bootstrap adımıyla atanır. Hiçbir gizli/service_role anahtarı uygulamaya eklenmez.
- Panel gerçek stok, sipariş, üretim, kalite, bakım veya personel operasyon kayıtları oluşturmaz.
- Node sözleşme testleri eklendi; bu aşamada test/CI/Android build/cihaz doğrulaması henüz çalıştırılmadı.
- Supabase migration canlı projeye uygulanmadı; OWNER bootstrap ve iki hesaplı yetki doğrulaması beklemede.
- Ara APK/ZIP teslim edilmedi.

Sonuç: Kod entegrasyonu yapıldı; canlı servis kurulumu ve doğrulama BEKLEMEDE.
