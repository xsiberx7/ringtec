# BURTEKS-AI Sohbet Hizmeti — Kurulum

Bu modül, yalnızca onaylı kişiler arasında birebir öğrenme sohbeti sağlar. Genel sohbet odası veya herkese açık kullanıcı dizini yoktur.

## 1. Supabase projesi
1. Kurum/yönetici tarafından bir Supabase projesi oluşturun.
2. Authentication > Providers bölümünde Email girişini etkin tutun ve e-posta doğrulamasını açık bırakın.
3. Authentication URL yapılandırmasında uygulamanın gerçek HTTPS alan adını ekleyin. Android WebView kullanımı için uygulama içi yönlendirme akışı ayrıca cihazda test edilmelidir.
4. SQL Editor'de `supabase/migrations/20261123000100_secure_learning_chat.sql` dosyasının tamamını çalıştırın.
5. Project Settings > API bölümünden Project URL ve yalnızca **publishable key** değerini alın. Secret/service_role anahtarını hiçbir zaman uygulamaya koymayın.

## 2. Realtime güvenliği
- Database/Realtime hizmetini etkinleştirin.
- Realtime > Settings içindeki **Allow public access** seçeneğini kapatın. Sohbet kanalları private olarak açılır.
- Mesaj bildirimi yalnızca opak mesaj kimliği yayınlar. Mesaj metni ayrıca veritabanı RLS kurallarından geçerek okunur.
- E-posta doğrulamasını kapatmayın. Projenin Auth e-posta/oturum sürelerini ve kötüye kullanım korumalarını düzenli kontrol edin.

## 3. Uygulama ayarı
`src/app/chat-config.js` içindeki boş alanları doldurun:
- `supabaseUrl`: Supabase Project URL
- `supabasePublishableKey`: `sb_publishable_...` biçimindeki public anahtar

Bu iki değer istemci tarafında kullanılmak üzere tasarlanmıştır. `sb_secret_...` veya service_role anahtarı eklemeyin. Değişiklikten sonra CI ve Android paket derlemesi çalıştırılmalıdır.

## 4. Kullanım ve güvenlik
- Kullanıcılar yalnızca tam kullanıcı adını bildikleri hesaba istek gönderebilir.
- Sohbet ancak karşı taraf isteği kabul ettikten sonra açılır.
- Engelleme, mesaj bildirme ve sunucu tarafı hız sınırları bulunur.
- Mesajlar en fazla 1.000 karakterdir; dosya, fotoğraf, ses ve konum paylaşımı yoktur.
- Mesajlar sunucuda saklanır. Bu nedenle üretim öncesi gizlilik metni, saklama süresi, moderasyon sorumluları ve yaşa uygun kullanım kuralları belirlenmelidir.
- Bu ilk sürüm uçtan uca şifreleme iddiasında bulunmaz. Sohbet içeriği hizmet sağlayıcısı/veritabanı yöneticisi tarafından teknik olarak erişilebilir olabilir.

## 5. Yayına almadan önce zorunlu doğrulama
- İki ayrı doğrulanmış test hesabıyla istek gönderme/kabul etme ve anlık mesajlaşma.
- Yetkisiz üçüncü hesabın sohbet geçmişine ve private Realtime kanalına erişemediğinin doğrulanması.
- Engelleme sonrasında yeni mesaj metninin okunamadığının doğrulanması.
- Mesaj/istek hız sınırları, rapor kaydı, oturum yenileme ve e-posta doğrulama testleri.
- Android gerçek cihazda klavye, ekran kaydırma, bağlantı kopması ve yeniden bağlanma testleri.

Canlı Supabase proje bilgileri bu depoya bağlı olmadığı için sohbet, bu ayarlar tamamlanmadan çevrim içi çalışır durumda değildir.
