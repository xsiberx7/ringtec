# Stage 12 — Rieter RING fitil besleme ve tüketim hesapları

## Kapsam
Fitil (roving), Rieter RING makinesine beslenen temel lifli ara üründür. Bu aşama yalnızca Rieter RING ring iplik hesaplarına fitil numarası, toplam çekim, fitil besleme hızı, fitil tüketimi ve fitil bobini ihtiyacını ekler.

## Uygulanan hesaplar
- Fitil Ne, Nm, tex ve dtex dönüşümü.
- Fitil tex / çıkış bileşeni tex ile toplam çekim.
- Hedef çıkış bileşeni ve toplam çekimden gerekli fitil tex.
- Ring çıkış hızı ve toplam çekimden fitil besleme hızı.
- Aktif iğ sayısı, fitil tex, besleme hızı, verim ve açıkça girilen kayıp varsayımından saatlik fitil tüketimi.
- Hedef fitil kütlesi ve bobin net kütlesinden gerekli tam bobin adedi.
- Hesapların mevcut calculation-registry.js üzerinden tek ortak registry'ye kaydedilmesi.

## Lycra / özlü iplik kuralı
Özlü iplikte fitil, kılıf bileşeni olarak ayrı hesaplanır. Bu durumda çıkış tex değeri toplam özlü iplik tex'i değil, kılıf (sheath) bileşeni tex'idir. Elastan/Lycra beslemesi mevcut core-yarn hesaplarında ayrı tutulur; fitil tüketimine dahil edilmez.

## Doğruluk ve sınırlar
- Toplam çekim bağıntısı doğrusal yoğunluk/kütle dengesi ilişkisidir; gerçek makine çekim bölgelerinin dağılımını veya ayarlarını tek başına belirlemez.
- Model, üretim yılı ve drafting konfigürasyonu doğrulanmadan makineye özgü çekim aralığı, roller ayarı veya hız limiti verilmez.
- Verim ve fitil kaybı kullanıcı tarafından girilen senaryo girdileridir; makine garantisi veya sabit fire değildir.
- Sonuç fitil girdi tüketimini hesaplar; ölçülmüş gerçek tüketim olarak etiketlenmez.

## Kaynak dayanağı
- Rieter G 38 resmi ürün sayfası: https://www.rieter.com/products/systems/ring-spinning-machines/ring-spinning-machine-g-38 — model bazlı ring makinesi teknik verileri ve drafting bağlamı.
- Rieter G 38 broşürü: https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-38-ring-spinning-machine-brochure-3236-v5-100402-en.pdf — drafting sistemi ve core-yarn cihazlarının fitil travers sistemiyle ilişkisi.
- Rieter Ring Spinning System: https://www.rieter.com/products/system-applications/ring-spinning-system — ring iplik sisteminde fitil hazırlama ve ring makinesi arasındaki proses akışı.
- Bu kaynaklar fitil besleme ve RING proses bağlamını destekler; genel kütle-denge formüllerinin yerine model-specific çekim ayarı veya limit sağlamaz.

## Test
Yeni testler fitil dönüşüm, çekim, besleme, tüketim, bobin ve ortak registry kaydını kapsar. CI sonucu PR açıldıktan sonra ayrıca doğrulanacaktır.