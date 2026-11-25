# RINGTEX

Ring iplik ve ring iplik makinelerine odaklanan teknik hesaplama platformu. GitHub deposunun adı TEXORA-AI olarak korunur; ürünün uzmanlık alanı RINGTEX'tir.

## Kesin kapsam
- Ring iplik numarası ve birim dönüşümleri (Ne, Nm, tex, dtex)
- Ring iplik bükümü ve büküm katsayıları
- Ring makinesi çekim (draft) hesapları
- Rieter ring iplik makinelerine ait doğrulanmış teknik parametreler
- İğ sayısı, devir, çıkış hızı ve teorik ring üretim hesapları
- Ring bobini/kop ağırlığı, karton masura darası ve iplik net ağırlığı
- Ring makinesi parametrelerine dayalı senaryo karşılaştırması
- Rieter teknik dokümanlarından doğrulanmış veri çıkarımı

## Kapsam dışı
Elastan/karışım reçeteleri, dokuma, örme, terbiye, boya, diğer iplik eğirme sistemleri ve makine türleri, genel ürün yönetimi, stok/sipariş/kalite/bakım yönetimi, canlı fabrika bağlantıları ve belirsiz formül placeholder'ları.

## Mimari ilkeler
- Bütün ring hesapları tek ortak hesaplama motoru ve registry üzerinden çalışır.
- Her sonuç birim, formül sürümü, varsayım, doğrulama ve kaynak izi taşır.
- Rieter teknik dokümanlarından çıkarılan değerler aday veridir; kullanıcı doğrulaması olmadan hesaplamaya alınmaz.
- Teknik hesaplama ve senaryo simülasyonudur; canlı üretim yönetimi değildir.

## Test
`npm test` ile çekirdek hesaplama testlerini çalıştırın.

## Geliştirme
Tarayıcıda `index.html` açılarak çalıştırılabilir.
