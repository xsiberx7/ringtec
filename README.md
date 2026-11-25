# RINGTEX

Rieter ring iplik makineleri, ring iplik mühendisliği ve Lycra/elastan özlü iplik hesaplamalarına odaklanan teknik hesaplama platformu. GitHub deposunun adı TEXORA-AI olarak korunur; ürünün adı RINGTEX'tir.

## Kesin kapsam
- İplik numarası ve birim dönüşümleri (Ne, Nm, tex, dtex).
- Ring bükümü, TPM/TPI, büküm katsayıları ve iğ devri/çıkış hızı ilişkisi.
- Ring makinesi çekim sistemi: toplam çekim, bölgesel çekim ve doğrulanmış makine düzenine göre çekim zinciri.
- Rieter ring makinesi konfigürasyonu: iğ sayısı, iğ devri, çıkış hızı, bilezik/gezdirici ve teorik üretim.
- Ring üretimi: teorik/varsayımsal verimle üretim, vardiya/gün toplamı, bobin/kop miktarı ve net ağırlık.
- Lycra/elastan özlü iplik: kılıf/öz bileşenleri, final tex, elastan yüzdesi, elastan çekim oranı, besleme hızı, bileşen tüketimi ve üretim.
- Enerji ve kapasite senaryoları: kWh/kg, teorik kapasite ve açıkça belirtilen varsayımlarla karşılaştırma.
- Rieter teknik referanslarının alınması, kaynak izi, OCR aday verisi ve uzman onayı.

## Lycra / özlü iplik sınırı
Elastan hesapları yalnızca ring makinesinde özlü iplik üretimi bağlamında yer alır. Genel elastan/karışım reçeteleri ve ring dışı prosesler kapsam dışıdır. Elastan draft oranı, besleme hızı ve final lineer yoğunluk tanımları her hesapta açıkça gösterilir. Makineye özgü ayar aralıkları, Rieter dokümanı ve makine konfigürasyonu doğrulanmadan öneri olarak sunulmaz.

## Kapsam dışı
Dokuma, örme, boya/terbiye, open-end/rotor, air-jet, kompaktı ayrı makine ailesi olarak ele alan hesaplar, genel ürün yönetimi, stok/sipariş/kalite/bakım yönetimi ve canlı fabrika bağlantıları.

## Mimari ilkeler
- Bütün hesaplar tek ortak hesaplama motoru ve registry üzerinden çalışır.
- Her sonuç birim, formül sürümü, varsayım, doğrulama ve kaynak izi taşır.
- Rieter teknik dokümanlarından çıkarılan değerler aday veridir; uzman/kullanıcı doğrulaması olmadan makine parametresi olarak kullanılmaz.
- Teorik üretim ile gerçek üretim ayrılır; verim yalnızca açıkça girilmiş senaryo girdisidir.
- Teknik hesaplama ve senaryo simülasyonudur; canlı üretim yönetimi değildir.

## Test
`npm test` ile çekirdek hesaplama testlerini çalıştırın.
