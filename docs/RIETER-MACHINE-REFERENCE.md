# RINGTEX — Rieter RING makine teknik referansları

**Amaç:** Kaynakla doğrulanmış, model/versiyon ayrımlı teknik referansları kayıt altına almak. Bu belge makine ayarı, çalışma reçetesi, kullanıcı varsayılanı veya genel Rieter limit tablosu değildir.

**Kaynak inceleme tarihi:** 26 Kasım 2026  
**Kullanım kuralı:** Aşağıdaki veriler yalnızca belirtilen model ve varyantın yayımlanmış ürün tanıtım verileridir. Gerçek makineye uygulanmadan önce makinenin tam modeli, üretim yılı, FE/SE tipi, donanım/opsiyon konfigürasyonu ve geçerli makine dokümanı eşleştirilmelidir. Üretici katalog değerleri kendiliğinden kullanıcı varsayılanı yapılmaz veya başka modele taşınmaz. Kullanıcının açık kurulu-konfigürasyon talimatıyla G 37, G 38, K 46 ve K 48 makine ekranlarında 1.824 iğ başlangıç girdisi kullanılır; bu alan düzenlenebilir ve üretici tarafından her makineye uygulanacak genel bir varsayılan değildir.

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

**Ürün sayfasındaki performans beyanları:** Rieter, G 38 için 90 saniyelik çevrimle %25 daha hızlı takım değiştirme ve bobin makinesine bağlı sistemlerde %12 daha hızlı SERVOdisc kops nakli bildirir. Kısa balon ayarının yeni makinelerde standart olduğunu, mevcut makineler için yükseltme olarak sipariş edilebildiğini belirtir. Ayrıca saha denemelerinde kopuşlarda %10'a kadar azalma veya kopuş seviyesi sabitken iğ devrinde %3–6 artış ve kopça ömründe %8 uzama sonuçlarını paylaşır. Bunlar üreticinin ürün sayfasındaki sistem/deneme beyanlarıdır; her makinede garanti edilen sonuç, otomatik hesaplama katsayısı veya kullanıcıya hız artırma önerisi değildir. Rieter ayrıca High-Speed Package takılı G 38 için %12 daha fazla iplik üretimi beyan eder; bu değer yalnızca belirtilen paket konfigürasyonuna aittir. ISM Premium'un tüm Rieter ring ve kompakt makinelerinde standart olduğunu belirtir; eski/kurulu makinede gerçek donanım ayrıca doğrulanmalıdır. Mevcut makinenin donanımı ve yükseltmeleri ayrıca doğrulanmalıdır.

### G 38 broşür ayrıntıları — konfigürasyon ayrımı

**Kaynak:** Rieter'ın G 38 Türkçe teknik broşürü (PDF): https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-38-ring-spinning-machine-brochure-3236-v5-94319-tr.pdf

**Paralel İngilizce V5 kaynağı:** https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-38-ring-spinning-machine-brochure-3236-v5-100402-en.pdf

Broşürün ayrıntılı tabloları genel ürün sayfasından daha fazla konfigürasyon ayrımı içerir. Bunlar da yalnızca kaynak referansıdır:

- **FE:** Standart tüm ham maddeler için yayımlanan aralık 132–3,7 tex; Nm 7,5–270; Ne 4,5–160. VARIOspin seçeneği ayrı olarak 132–2,4 tex; Nm 7,5–423; Ne 4,5–250 şeklinde yayımlanır.
- **SE:** Pamuk için 90–3,7 tex; Nm 11–270; Ne 6,5–160. Karışımlar ve MMF için 60–3,7 tex; Nm 17–270; Ne 10–160.
- **İğ aralığı / kapasite:** Broşürde 70 mm iğ aralığı için 1.824, 75 mm için 1.632 maksimum iğ sayısı belirtilir; genel ürün sayfasındaki 1.824 değeri her iğ aralığı için varsayılmamalıdır.
- **Bilezik çapı / tüp / DUI:** Broşür bu seçenekleri iğ aralığı ve High-Speed Package gibi konfigürasyonlarla ilişkilendirir. Birbiriyle uyumlu olduğu doğrulanmadan bu seçenekler bir hesaplama kuralına dönüştürülmez.

Bu ayrıntılar hesaplama motoruna otomatik limit, preset veya makine profili olarak aktarılmaz. Makine model yılı, opsiyonları ve üretici dokümanı ile doğrulanmadan uygulanamaz.

**Hammadde notu:** Rieter sayfası pamuk, sentetik lifler ve 63 mm'ye kadar karışımları belirtir. Bu ifade her lif/karışım için otomatik proses uygunluğu anlamına gelmez.

**Kaynak doğrulama notu — basınçlı hava tüketimi:** Türkçe V5 PDF tablosunda tüketim birimi `Nm³/s` yazılmıştır; aynı V5 broşürünün Rieter alan adındaki İngilizce sürümünde aynı üç sayısal değer açıkça `Nm³/h` olarak verilir (1.440 iğe kadar yaklaşık 1,5; 1.632 iğe kadar 1,75; 1.824 iğe kadar 2 Nm³/h). Bu paralel kaynak, Türkçe tablodaki `/s` gösteriminin kuvvetle muhtemel yazım/baskı hatası olduğunu gösterir; yine de kaynak sürümleri ayrı tutulur ve Türkçe satır sessizce değiştirilmez. Bu tüketim değerleri mevcut aşamada hesaplama motoruna, otomatik uyarıya veya varsayılan makine profiline aktarılmaz.

**Varyant notu:** FE ve SE iplik numarası, büküm ve çekim aralıkları aynı değildir. FE/SE seçimi yapılmadan tek bir G 38 aralığı kullanılamaz. Kaynakta belirtilmeyen SE VARIOspin aralığı boş bırakılır; tahmin edilmez.

### G 38 makine uzunluğu hesaplaması

Rieter V5 Türkçe broşürünün 30. sayfasındaki formül, uygulamada ayrı bir hesaplama olarak tanımlandı:

`L = (iğ sayısı / 2 × iğler arası mesafe) + ara tahrik (IMD) + sabit C`

- IMD uzunluğu 600 mm'dir; seçilmediyse 0 mm eklenir.
- Sabit C, tek/çift taraflı emiş ve makine sonu seçimine göre alınır: C1 (ROBOload + WILDload), C2 (ROBOload), C3 (bobin makinesi bağlantısı).
- Tek taraflı emiş 1.440 iğe kadar; çift taraflı emiş 1.296 iğden itibaren ve IMD ile birlikte tanımlanır.
- IMD olmadan 1.248 iğe kadar tüm ham maddeler; 70 mm iğ aralığında %100 pamuk için 1.440 iğe kadar izin verilen broşür konfigürasyonu uygulanır.
- Hesap, 48 iğ/seksiyon esasını korur. Standart minimum 288 iğdir; broşürde 144 iğ seçeneği yalnızca talep üzerine belirtilir. Uygulamada bu seçenek ancak kullanıcı özel sipariş konfigürasyonunu ayrıca işaretlerse hesaplanır.
- Sonuç makine yerleşim uzunluğudur; bina/servis boşlukları ve müşteri özel ekipmanları dahil değildir.

Broşürün örnek konfigürasyonu (1.824 iğ, 70 mm, IMD, çift taraflı emiş, bobin makinesi bağlantısı) için hesap: `63.840 + 600 + 5.636 = 70.076 mm`. Bu örnek, hesaplama testinde birebir doğrulanır.

### Uygulama referans kataloğu — kaynak sürümlü kayıt

G 38 için uygulama içi salt okunur teknik kayıt, ayrı `src/core/rieter-ring-machine-reference-catalog.js` modülünde tutulur. Makine sınıfı `RING`, teknoloji alt türü `ring` olarak korunur. FE ve SE varyantlarının değerleri her kaynak kaydında ayrı tutulur. COMPACTdrum, COMPACTapron ve COMPACTeasy yalnızca isteğe bağlı kompaktlama donanımlarıdır; G 38'i K serisi kompakt iplik makinesi sınıfına dönüştürmez.

Ürün sayfasındaki ortak üst değerler ile V5 Türkçe broşüründeki iğ aralığına bağlı kapasite ve FE/SE ayrıntıları farklı kaynak kayıtlarında saklanır. Ürün sayfası maksimum iğ sayısını 1.824 olarak özetler; broşür 70 mm iğ aralığında 1.824, 75 mm'de 1.632 değerini verir. Bu nedenle 1.824 değeri 75 mm konfigürasyonuna taşınmaz. RINGTEX makine ekranında 1.824 başlangıç değeri 70 mm konfigürasyonuyla gösterilir; kullanıcı 75 mm seçerse doğrulanmış G 37/G 38/K 48 kapasite sınırına göre iğ sayısı 1.632'ye uyarlanır. İğ sayısı alanı her durumda düzenlenebilir. Kaynaklarda bulunmayan değerler boş bırakılır; hesaplama varsayımı veya otomatik limit oluşturulmaz.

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

## RINGTEX kurulu makine başlangıç girdisi

Kullanıcının proje için verdiği kurulu konfigürasyon talimatı doğrultusunda G 37, G 38, K 46 ve K 48 makine ekranlarında iğ sayısı başlangıç girdisi **1.824** olarak gösterilir ve kullanıcı tarafından değiştirilebilir. G 37, G 38 ve K 48 için 1.824 iğ kapasitesi 70 mm iğ aralığıyla uyumludur; 75 mm seçildiğinde ilgili üretici broşüründeki 1.632 iğ sınırı kullanılır. K 46 için Rieter LINK 69/2016, ilgili model neslini 1.824 iğe kadar doğrular; ancak K 46 iğ aralığı ve makine uzunluğu sabitleri bu kaynaktan çıkarılamaz. Bu nedenle K 46 ekranında iğ aralığı veya uzunluk varsayımı yapılmaz.

Bu başlangıç girdisi üreticinin bütün makineler için önerdiği bir ayar değildir; kullanıcının mevcut kurulu makine konfigürasyonu için verdiği proje talimatıdır. Her makineye ait gerçek kurulum, seri numarasına özel Rieter dokümanı ve saha ölçüsüyle doğrulanmalıdır.

## Rieter K 46 — kompakt ring eğirme, katalog referansı

**Kaynak:** Rieter K 46 Compact Spinning Machine katalog taraması; Rieter kataloğu, DirectIndustry üzerinde barındırılıyor:  
https://pdf.directindustry.com/pdf/rieter/k-46-compact-spinning-machine/172425-658308.html

**Kaynak niteliği:** Katalog Rieter markalı dokümandır ancak barındırma adresi Rieter'ın kendi alan adı değildir. Bu nedenle K 46 değerleri, makinenin orijinal kitapçığı/seri numarasına özel teknik dosyası ile doğrulanması gereken ikincil erişim referansı olarak işaretlenir.

| Yayımlanmış teknik özellik | K 46 katalog değeri |
|---|---:|
| İplik numarası | 59–3,7 tex; Nm 17–270; Ne 10–160 |
| Büküm aralığı | 200–3.000 T/m |
| Mekanik iğ devri | 25.000 dev/dak'a kadar |
| Ana motor gücü | İğ sayısı ve iplik numarasına bağlı 40 / 55 / 80 kW |
| Şebeke bağlantısı | 400–420 V; 50/60 Hz; diğer gerilimler opsiyonel |
| Basınçlı hava asgari besleme basıncı | 7 bar |

Katalogda katı emiş tamburu ve emiş insertleriyle kompaktlama, elektronik çekim sistemi, ara tahrik seçeneği, Rieter dört iğli bant tahriki, Detect hava kılavuz elemanı ve SERVOgrip takım çıkarma sistemi gibi donanım açıklamaları bulunur. ISM donanımı katalogda opsiyon olarak belirtilmiştir. Bunlar tüm K 46 makinelerinde aynı donanımın bulunduğu anlamına gelmez.

Rieter'ın güncel bakım paketleri uyumluluk tablosunda K 46'yı kompakt iplik makinesi olarak listeler. Bu, modelin Rieter kompakt makine ailesine ait olduğunu ve bakım desteği kapsamındaki model listesinde yer aldığını gösterir; tek başına her yedek parçanın veya retrofit'in her K 46 varyantıyla uyumlu olduğunu kanıtlamaz:  
https://www.rieter.com/fileadmin/user_upload/services/documents/after-sales/maintenance-packages/ring-and-compact-spinning-maintenance-packages-brochure-3877-en.pdf

## Rieter K 48 — kompakt ring eğirme, güncel ürün referansı

**Resmî ürün sayfası:** https://www.rieter.com/tr/ueruenler/sistemler/kompakt-iplikcilik-makinalari/kompakt-iplik-makinasi-k-48  
**Resmî Türkçe teknik broşür:** https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-k-48-compact-spinning-machine-brochure-3237-v6-99474-tr.pdf

### Ürün sayfasındaki yayımlanmış değerler

| Yayımlanmış teknik özellik | K 48 ürün sayfası |
|---|---:|
| İplik numarası | Ne 20–160; Ne 250 opsiyonel |
| Büküm aralığı | 200–3.000 T/m |
| Mekanik çekim | 8–120 kat |
| Teknolojik çekim önerisi | 8–80 kat |
| İğ devri | 28.000 dev/dak'a kadar |
| Teslim hızı | 40 m/dak'a kadar |
| Maksimum iğ sayısı | 1.824 (ürün sayfasında yayımlanan genel üst değer; iğ aralığına göre ayrıntı V6 broşüründe) |
| İğ aralığı | 70 / 75 mm |
| Bireysel iğ izleme | ISM Premium |
| Otomasyon | SERVOdisc, SERVOtrail, ROBOspin; Multilink/Multilot seçenekleri |

### K 48 broşüründeki ayrıntılar ve varyant ayrımı

V6 Türkçe broşürü, ürün sayfasındaki özet verilerden daha ayrıntılı malzeme ve donanım ayrımları verir:

- **Standart iplik numarası:** Pamuk için 29,5–3,7 tex; Nm 34–270; Ne 20–160.
- **Suni/sentetik elyaf ve karışımlar:** 29,5–6 tex; Nm 34–169; Ne 20–100.
- **Opsiyonel ince pamuk:** 29,5–2,4 tex; Nm 34–423; Ne 20–250.
- **Çekim:** Broşür standart mekanik çekimi 8–130 kat, teknolojik çekim aralığını 8–80 kat; VARIOspin mekanik çekimini 6–250 kat olarak verir. Ürün sayfasında standart mekanik çekim 8–120 kat gösterilir. Bu farklılık tek bir ortak aralığa indirgenmez; makine revizyonu, donanımı ve uygulanacak teknik doküman doğrulanmalıdır.
- **İğ sayısı / iğ aralığı:** V6 broşürü 70 mm iğ aralığında en fazla 1.824, 75 mm'de en fazla 1.632 iğ; minimum 288 (144 talep üzerine) ve bölüm başına 48 iğ belirtir. Bu ayrıntı ürün sayfasının kısa özetine değil, V6 broşürüne aittir.
- **Bilezik çapları:** 70 mm iğ aralığında 34 / 36 / 38 / 40 / 42 / 45 mm; 75 mm iğ aralığında 42 / 45 / 48 / 51 mm ve parantez içinde 54 mm seçeneği listelenir.
- **Tüp ölçüleri:** 70 mm iğ aralığında 180–230 mm; 75 mm'de 220–250 mm tüp uzunluğu yayımlanır. DUI 18 ve DUI 20 seçenekleri listelenir; DUI 16 ise LENA 28 iğ ve 34 mm bilezik kombinasyonuyla ilişkilendirilir.
- **Ana motor:** İğ sayısına bağlı olarak 55 kW ve IE4 seçenekleri 75 / 90 / 110 kW olarak yayımlanır.
- **Çekim sistemi tahriki:** Broşür konfigürasyonuna göre standart 5–17,5 kW; IMD olmadan 4,4–8,8 kW; VARIOspin 4,4–15,6 kW.
- **Bilezik bankı tahriki:** 1,75 kW.
- **Şebeke ve yardımcı sistemler:** 380–440 V, 50/60 Hz; basınçlı hava asgari besleme basıncı 7 bar. Broşürde iğ sayısına göre yaklaşık 1,5 / 1,75 / 2 Nm³/h basınçlı hava tüketimi ve geçiş noktasında 50–200 Pa gerekli düşük basınç aralığı verilir.
- **Kompaktlama sistemi:** Aşınmaya dayanıklı delikli tambur ve Detect hava kılavuz elemanı; ürün sayfası ek bir emiş sistemine ihtiyaç olmadığını belirtir.
- **Yüksek hız paketi:** LENA 28 iğ, 34 mm bilezik ve DUI 16 tüp/iğ boyutu birlikte tanımlanır. Bu bileşenler makinenin gerçek opsiyon listesi doğrulanmadan otomatik uyumlu kabul edilmez.

**K 48 ürün sayfası ve broşür ayrımı:** Ürün sayfası maksimum iğ sayısını 1.824 olarak verir ve 70/75 mm iğ aralığı seçeneklerini listeler; 70 mm için 1.824 ve 75 mm için 1.632 ayrımı V6 broşürünün makine verileri tablosunda yer alır. İplik numarası, çekim, motor ve emiş verileri kaynağın sürümüne ve makine konfigürasyonuna bağlıdır. Örneğin ürün sayfasındaki 8–120 mekanik çekim ile V6 broşüründeki 8–130 değeri ayrı kaynak kayıtları olarak korunur. Varyant ve sürüm belirsizken tek bir limit seçilmez.

### Yeni nesil G 38 — Rieter V1 Türkçe broşür referansı

**Kaynak:** Rieter, *Yeni G 38 jenerasyonu ile üst düzey ring ve kompakt iplik üretimi*, V1 Türkçe, 3694-v1 tr.  
https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-38-new-generation-v4-brochure-3694-v1-100153-tr.pdf

Bu kaynak, G 38 ürün sayfası ve V5 teknik broşüründen ayrı bir yeni nesil ürün/performans kaydı olarak uygulama kataloğuna eklenmiştir. Üretici beyanları genel hesaplama katsayısı veya her makine için garanti olarak kullanılmaz.

| Broşürdeki açıklama | Kaynakta bildirilen değer | Kullanım notu |
|---|---:|---|
| İğ devri | 28.000 dev/dak'a kadar | Yüksek hız paketi ve uygun donanım bağlamı |
| Teslim hızı | 40 m/dak'a kadar | İplik özellikleri ve eğirme parametrelerine bağlı |
| Takım değiştirme döngüsü | 90 saniye; özet bölümünde 90 saniyeden kısa | Üretici sistem beyanı; her kurulu makine için garanti değil |
| SERVOdisc taşıma hızı | 45 kops/dakikaya kadar | Autoconer X6 bağlantısı bağlamında |
| SERVOdisc iyileşmesi | Önceki çözüme göre %12 daha hızlı | Bobin makinesi bağlantı konfigürasyonuna bağlı |
| Yüksek Hız Paketi üretim iddiası | %12'ye kadar daha fazla üretim | Yalnızca tarif edilen eşleştirilmiş paket karşılaştırması |
| Kops içeriği | %10'a kadar daha fazla | DUI 16 ve 34 mm bilezik karşılaştırması |
| Kısa balon ayarı | Sabit kopuş oranında %2'ye kadar üretim artışı | Kopuş azaltımı alternatifi; iki kazanım toplanmaz |

**Yüksek Hız Paketi:** LENA 28 iğ + 34 mm bilezik + DUI 16 masura bileşenleri birlikte tanımlanır. Bu kombinasyon tüm G 38 makinelerinde varsayılmaz.

**Kısa balon ayarı:** Broşür, kopuşların azaltılması ve kopça ömrünün uzatılması veya kopuş oranı sabitken %2'ye kadar üretim artışı seçeneklerini açıklar. Bunlar alternatif üretici beyanlarıdır. Ne 60 pamuk örneğinde +3.000 dev/dak ve yılda +21 ton ifadesi, broşürün örnek koşullarına bağlıdır; genel üretim çarpanı değildir.

**FE / SE:** Yeni nesil G 38, FE için elektronik FLEXIdraft ve SE için yarı elektronik çekim sistemi ile modüler sunulur. İplik numarası değişimindeki panel/manuel ayar açıklamaları varyantına göre ayrıdır; gerçek makinenin revizyonu ve donanım listesi doğrulanmalıdır.

**Ek sistemler:** Broşür tek kanallı kompaktlama düzeninin ana emiş ünitesini kullandığını ve ek emiş tesisatı/motor gerektirmediğini açıklar. Güç takibi yeni nesil G 38 için standart konfigürasyon olarak belirtilir; bu özellik önceki G 38 nesillerine otomatik olarak taşınmaz.

Bu yeni nesil kaynak kaydı, eski G 38 V5 kaynaklarını silmez veya onların yerine geçmez. Seri numarasına özgü kullanım talimatı ve gerçek donanım listesi her zaman önceliklidir.


## Uygulama entegrasyon kuralları

1. Bu referans aralıkları kullanıcı girdilerinin yerine geçmez; alanlara otomatik değer olarak yazılmaz.
2. G 38 FE ve G 38 SE ayrı varyantlardır; değerleri birleştirilmez.
3. G 37 verileri G 38'e veya başka Rieter modeline aktarılmaz.
4. K 46 ve K 48 kompakt ring eğirme makinesi ailesinde ayrı model kayıtlarıdır; G serisi konvansiyonel ring profilleriyle birleştirilmez.
5. K 46 katalog değerleri ikincil barındırma kaynağından geldiği için orijinal makine dokümanı doğrulaması olmadan hesaplama motorunda limit/uyarı kuralı yapılamaz.
6. K 48 ürün sayfası ve broşür arasındaki çekim gibi farklar kaynağı ve revizyonu korunarak saklanır; değerler ortalanmaz veya sessizce uzlaştırılmaz.
7. "Üst değere kadar" biçimindeki yayımlanmış hız/teslim değerleri, her konfigürasyonda güvenli/uygun çalışma garantisi veya önerilen hedef değildir.
8. Teknik aralıklar yalnızca model, yıl, opsiyon ve geçerli Rieter doküman revizyonu eşleştiğinde uyarı/karşılaştırma amacıyla kullanılabilir.
9. Rieter'in model/konfigürasyona özgü işletme talimatı ve güncel makine belgeleri, genel tanıtım sayfası/broşüründen üstündür.
10. Kaynak revizyonu, sayfa/URL, inceleme tarihi ve onay durumu saklanmadan bir değer hesaplama motoruna makine kuralı olarak alınamaz.

**K 48 makine uzunluğu hesabı:** Resmî Türkçe V6 broşürünün 30. sayfasındaki uzunluk formülü uygulamada ayrı `rieter.k48.machine-length` hesabına bağlanmıştır. K 48 IMD uzunluğu 70 mm iğ aralığında 630 mm, 75 mm iğ aralığında 600 mm olarak tutulur. Sabit C1/C2/C3 değerleri emiş yönüne göre ayrı uygulanır. Tek taraflı emiş 1.440 iğ ile, çift taraflı emiş 1.296 iğden itibaren ve IMD ile sınırlandırılır. Broşür örneği 1.824 iğ, 70 mm, çift taraflı emiş, IMD ve C3 için 70.106 mm sonucunu verir. Bu sonuç geometri hesabıdır; yerleşim/servis boşluğu içermez.

**Mevcut durum:** K 48 uzunluk hesabı, kullanıcının belirlediği kurulu konfigürasyona uygun 1.824 iğ / 70 mm başlangıç girdisiyle açılır; her iki alan da değiştirilebilir ve 75 mm seçildiğinde 1.632 iğ sınırı uygulanır. Bu, üretici kataloğundan türetilmiş evrensel bir makine preset'i değildir. Diğer kaynak referansları otomatik çalışma limitine dönüştürülmez.
