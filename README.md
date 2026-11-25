# RINGTEX

RINGTEX, yalnızca **Rieter RING (ring iplik) makineleri** ve bu makinelerde üretilen ring iplikler için mühendislik hesaplama motorudur. Başka üretici, makine ailesi veya tekstil prosesi ürün kapsamına alınmaz.

## Kapsam
- Ring iplik numarası ve birim dönüşümleri: Ne, Nm, tex, dtex.
- Fitil (roving) numarası, toplam çekim, besleme hızı, saatlik fitil tüketimi ve bobin ihtiyacı; özlü iplikte fitil/kılıf tüketimi elastandan ayrı.
- Ring iplik bükümü: TPM/TPI, doğrulanmış büküm katsayısı konvansiyonları.
- Rieter RING iğ devri, çıkış hızı, büküm ve çekim ilişkileri.
- Rieter RING makinesinin doğrulanmış konfigürasyonuna göre iğ sayısı, aktif iğ, bilezik/gezdirici ve teorik üretim.
- Ring iplik üretimi: teorik kg/saat, açıkça girilen verim senaryosu, vardiya/gün üretimi.
- Ring kopu/masurası: brüt, dara, net ağırlık ve kop adedi.
- Rieter RING üzerinde desteklendiği doğrulanmış özlü iplik uygulamasında Lycra/elastan: kılıf/öz tex, elastan yüzdesi, çekim/besleme ilişkisi ve bileşen tüketimi.
- Enerji ve özgül enerji: yalnızca girilen güç ve üretim verileriyle.
- Rieter RING teknik dokümanları, kaynak izi ve onaylı makine parametreleri.

## Kesin kapsam dışı
Diğer üreticiler; open-end/rotor, air-jet, ayrı compact makine ailesi, dokuma, örme, boya/terbiye; genel karışım reçeteleri; stok, sipariş, kalite, bakım veya canlı fabrika yönetimi.

## Doğruluk kuralları
- Bütün hesaplamalar tek ortak hesaplama motoru ve registry üzerinden yürütülür.
- Her formül birim, konvansiyon, varsayım, sürüm ve kaynak izi taşır.
- Rieter dokümanından çıkarılan parametreler uzman onayı olmadan etkinleştirilmez.
- Teorik üretim, senaryo üretimi ve ölçülmüş gerçek üretim birbirinden ayrılır.
- Makine modeli ve opsiyon konfigürasyonu doğrulanmadan hız/çekim/ayar limiti önerilmez.

## Test
`npm test` ile çekirdek testleri çalıştırın.
