# Stage 21 — Fitil bobini bitiş süresi arayüzü

## Amaç
Stage 20'de canonical Rieter RING hesaplama motoruna eklenen fitil bobini uzunluğu, besleme hızı, bitiş süresi ve toplam tüketim hesaplarını kullanılabilir bir Türkçe arayüze bağlamak.

## Tamamlananlar
- index.html içindeki ana giriş ve navigasyon, gerçek src/main.js ve src/styles.css dosyalarıyla tamamlandı.
- Fitil ve çıkış iplik numarası girişlerinde tex, dtex, Nm ve Ne birimleri desteklendi.
- Dolu bobin için brüt ağırlık ve boş masura darasından net fitil kütlesi hesaplanıyor.
- Kısmen kullanılmış bobin için kalan net fitil ağırlığı doğrudan girilebiliyor.
- İğ devri, TPM, toplam iğ sayısı ve aktif iğ sayısı girilebiliyor; 1824 yalnızca başlangıç değeri, makine kuralı değil.
- Bobin uzunluğu, fitil besleme hızı, toplam çekim, tahmini bitiş süresi ve makine toplam fitil tüketimi gösteriliyor.
- Hesaplama arayüzü bütün sonuçlar için mevcut canonical Rieter RING engine'i çağırıyor; ikinci bir hesaplama motoru eklenmedi.
- Türkçe ondalık virgül girişleri ve süre biçimlendirmesi için saf form-adaptör fonksiyonları ve testleri eklendi.
- Mobil ekranlara uyumlu stil ve erişilebilir hata/sonuç alanları eklendi.

## Sınırlamalar
- Süre, kesintisiz çalışma varsayımına dayalı teorik tahmindir; makine duruşları, fitil kopuşları, ekleme, bobin değişimi, atık ve bobinler arasındaki doluluk farkları hesaba katılmaz.
- Özlü iplikte çıkış tex alanı, fitilin oluşturduğu kılıf bileşeninin tex değeridir.
- 1824 iğ sayısı varsayılan giriş değeridir; gerçek makine konfigürasyonu kullanıcı tarafından doğrulanmalıdır.
- Diğer navigasyon başlıkları sonraki UI aşamalarında tamamlanacaktır.
- Elektrik, güç veya enerji hesabı eklenmemiştir.

## Test
GitHub Actions, tüm Node.js testlerini çalıştırır. PR head ve main merge commit CI sonucu başarılı olmadan aşama tamamlanmış sayılmaz.
