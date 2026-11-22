# BURTEKS-AI yerel veri ve gizlilik notu

## Mevcut uygulama sürümünün veri akışı

- Uygulama hesabı, kullanıcı profili, uzaktaki veritabanı bağlantısı veya telemetri gönderimi bulunmaz.
- Teknik kaynak, teknik iddia ve makine referansı taslakları Android WebView DOM storage içindeki yerel tarayıcı depolamasında tutulur.
- Textile Academy ders tamamlama işaretleri ayrı bir yerel anahtarda saklanır; sunucuya gönderilmez ve çalışan performans kaydı oluşturmaz. İstenirse yalnızca ders kimliklerini içeren ayrı bir Academy ilerleme JSON yedeği oluşturulabilir; bu yedek Teknik Bilgi Merkezi taslak yedeğinden ayrıdır.
- Taslaklar yalnızca eğitim ve teknik referans kapsamındadır; fabrika stok, sipariş, üretim, kalite veya bakım operasyon verisi değildir.
- Yeni teknik iddialar ve makine referansları UNVERIFIED durumunda saklanır.
- Teknik Bilgi Merkezi JSON dışa aktarma dosyası yalnızca teknik taslakları içerir; Academy ilerleme yedeği ayrı oluşturulur. Kullanıcı her iki dosyayı paylaşmadan önce içeriğini kontrol etmelidir.
- İçe aktarılan iddialar ve makine referansları güvenlik amacıyla UNVERIFIED durumuna düşürülür.
- Teknik Bilgi Merkezi içindeki "Tüm yerel taslakları sil" kontrolü, cihazdaki kaynak, iddia ve makine referansı taslaklarını temizler.
- Uygulama kaldırılırsa veya Android uygulama verisi temizlenirse yerel taslaklar ve Academy öğrenme ilerlemesi kaybolabilir; teknik taslaklar gerekiyorsa kullanıcı önceden kendi yedeğini almalıdır.

## Güvenlik sınırları

- Android uygulamasında INTERNET izni tanımlı değildir.
- WebView yalnızca yerel HTTPS appassets origin'inde gezinir; harici URL yönlendirmesi ve cleartext trafik engellenir. File access kapalıdır; content URI erişimi yalnızca kullanıcı tarafından Android dosya seçicisinden seçilen JSON dosyasının içe aktarımı için açılır.
- Kaynak bağlantıları metin olarak saklanır; uygulama bu adreslere otomatik bağlanmaz.
- Yerel taslak deposuna gizli, kişisel veya paylaşılmaması gereken kurumsal belge içeriği eklenmemelidir.
- Bu belge mevcut uygulama davranışını açıklar; gelecekte sunucu, hesap veya AI sağlayıcısı bağlanırsa veri akışı ayrıca tasarlanıp güncellenmelidir.
