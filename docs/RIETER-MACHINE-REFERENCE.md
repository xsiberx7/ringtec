# RINGTEX — Resmî Rieter RING makine teknik referansları

**Amaç:** Kaynakla doğrulanmış, model/versiyon ayrımlı teknik referansları kayıt altına almak. Bu belge makine ayarı, çalışma reçetesi, kullanıcı varsayılanı veya genel Rieter limit tablosu değildir.

**Kaynak inceleme tarihi:** 26 Kasım 2026  
**Kullanım kuralı:** Aşağıdaki veriler yalnızca belirtilen model ve varyantın yayımlanmış ürün tanıtım verileridir. Gerçek makineye uygulanmadan önce makinenin tam modeli, üretim yılı, FE/SE tipi, donanım/opsiyon konfigürasyonu ve geçerli makine dokümanı eşleştirilmelidir. Hiçbir değer hesaplama alanına otomatik doldurulmaz veya başka modele taşınmaz.

## Rieter G 38 — FE ve SE

**Kaynak:** Rieter, Ring Spinning Machine G 38 — High Speed and Flexibility  
https://www.rieter.com/products/systems/ring-spinning-machines/ring-spinning-machine-g-38

| Yayımlanmış teknik özellik | G 38 FE | G 38 SE |
|---|---:|---:|
| İplik numarası | 4.5–160 Ne | 6.5–160 Ne |
| Büküm aralığı | 200–3,000 T/m | 400–3,000 T/m |
| Mekanik çekim | 8–130 kat | 12–95 kat |
| Tavsiye edilen çekim | 10–80 kat | 12–80 kat |
| VARIOspin ile çekim | 6–250 kat | Kaynak sayfada belirtilmemiş |
| İğ devri | Ürünün yayımlanmış üst değeri 28,000 dev/dak | Ürünün yayımlanmış üst değeri 28,000 dev/dak |
| Teslim hızı | Ürünün yayımlanmış üst değeri 40 m/dak | Ürünün yayımlanmış üst değeri 40 m/dak |
| Maksimum iğ sayısı | 1,824 | 1,824 |
| İğ aralığı | 70 / 75 mm | 70 / 75 mm |



### G 38 broşür ayrıntıları — konfigürasyon ayrımı

**Kaynak:** Rieter'ın G 38 Türkçe teknik broşürü (PDF): https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-38-ring-spinning-machine-brochure-3236-v5-94319-tr.pdf

Broşürün ayrıntılı tabloları genel ürün sayfasından daha fazla konfigürasyon ayrımı içerir. Bunlar da yalnızca kaynak referansıdır:

- **FE:** Standart tüm ham maddeler için yayımlanan aralık 132–3,7 tex; Nm 7,5–270; Ne 4,5–160. VARIOspin seçeneği ayrı olarak 132–2,4 tex; Nm 7,5–423; Ne 4,5–250 şeklinde yayımlanır.
- **SE:** Pamuk için 90–3,7 tex; Nm 11–270; Ne 6,5–160. Karışımlar ve MMF için 60–3,7 tex; Nm 17–270; Ne 10–160.
- **İğ aralığı / kapasite:** Broşürde 70 mm iğ aralığı için 1.824, 75 mm için 1.632 maksimum iğ sayısı belirtilir; genel ürün sayfasındaki 1.824 değeri her iğ aralığı için varsayılmamalıdır.
- **Bilezik çapı / tüp / DUI:** Broşür bu seçenekleri iğ aralığı ve High-Speed Package gibi konfigürasyonlarla ilişkilendirir. Birbiriyle uyumlu olduğu doğrulanmadan bu seçenekler bir hesaplama kuralına dönüştürülmez.

Bu ayrıntılar hesaplama motoruna otomatik limit, preset veya makine profili olarak aktarılmaz. Makine model yılı, opsiyonları ve üretici dokümanı ile doğrulanmadan uygulanamaz.

**Hammadde notu:** Rieter sayfası pamuk, sentetik lifler ve 63 mm'ye kadar karışımları belirtir. Bu ifade her lif/karışım için otomatik proses uygunluğu anlamına gelmez.

**Varyant notu:** FE ve SE iplik numarası, büküm ve çekim aralıkları aynı değildir. FE/SE seçimi yapılmadan tek bir G 38 aralığı kullanılamaz. Kaynakta belirtilmeyen SE VARIOspin aralığı boş bırakılır; tahmin edilmez.

## Rieter G 37 — yayımlanmış broşür verileri

**Kaynak:** Rieter, Ring Spinning Machine G 37 brochure (PDF)  
https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-37-ring-spinning-machine-brochure-3218-v7-99473-en.pdf

| Yayımlanmış teknik özellik | Broşür verisi |
|---|---:|
| Pamuk iplik numarası | 90–3.7 tex; Nm 11–270; Ne 6.5–160 |
| Karışım / sentetik iplik numarası | 60–3.7 tex; Nm 17–270; Ne 10–160 |
| Büküm aralığı | 400–3,000 T/m |
| Mekanik çekim | 12–95 kat |
| Teknolojik çekim | 12–80 kat |
| Maksimum iğ sayısı, 70 mm iğ aralığı | 1,824 |
| Maksimum iğ sayısı, 75 mm iğ aralığı | 1,632 |
| Minimum iğ sayısı | 288 (broşürde 144'ün talep üzerine olduğu da belirtilir) |
| Bölüm başına iğ | 48 |
| İğ devri | HPS 28 / LENA 28 ile 28,000 dev/dak'a kadar |

Broşürde bilezik çapları iğ aralığına göre farklı listelenmiştir. Bunlar yalnızca G 37 broşüründeki konfigürasyon seçenekleridir; gerçek makinenin bilezik, kopça, iğ ve tüp kombinasyonu ayrıca doğrulanmalıdır.

## Uygulama entegrasyon kuralları

1. Bu referans aralıkları kullanıcı girdilerinin yerine geçmez; alanlara otomatik değer olarak yazılmaz.
2. G 38 FE ve G 38 SE ayrı varyantlardır; değerleri birleştirilmez.
3. G 37 verileri G 38'e veya başka Rieter modeline aktarılmaz.
4. "Üst değere kadar" biçimindeki yayımlanmış hız/teslim değerleri, her konfigürasyonda güvenli/uygun çalışma garantisi veya önerilen hedef değildir.
5. Teknik aralıklar yalnızca model, yıl, opsiyon ve geçerli Rieter doküman revizyonu eşleştiğinde uyarı/karşılaştırma amacıyla kullanılabilir.
6. Rieter'in model/konfigürasyona özgü işletme talimatı ve güncel makine belgeleri, genel tanıtım sayfası/broşüründen üstündür.
7. Kaynak revizyonu, sayfa/URL, inceleme tarihi ve onay durumu saklanmadan bir değer hesaplama motoruna makine kuralı olarak alınamaz.

**Mevcut durum:** Bu kayıt kaynaklı referans dokümanıdır. Henüz hesaplama motorunda makine varsayılanı, otomatik limit kontrolü veya preset olarak kullanılmaz.
