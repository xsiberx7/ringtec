[![RINGTEX CI](https://github.com/xsiberx7/RINGTEX/actions/workflows/ci.yml/badge.svg)](https://github.com/xsiberx7/RINGTEX/actions/workflows/ci.yml)

 # RINGTEX

RINGTEX, yalnızca **Rieter RING (ring iplik) makineleri** ve bu makinelerde üretilen ring iplikler için teknik hesaplama platformudur. Kullanıcı arayüzünün dili Türkçedir; tex, Nm, TPM ve RPM gibi teknik birim/kısaltmalar uluslararası gösterimleriyle korunur.

## Kapsam
- Ring iplik ve fitil numarası dönüşümleri: Ne, Nm, tex, dtex.
- Fitil toplam çekimi, silindir çevresel hızları, ön/arka silindir hız oranı, besleme hızı, tüketimi, bobin uzunluğu ve tahmini bobin bitiş süresi.
- Rieter RING iğ devri, çıkış hızı, büküm ve çekim ilişkileri.
- Açıkça girilen toplam/aktif iğ sayısına göre teorik ring üretimi ve fitil tüketimi.
- Ring iplik bükümü: TPM/TPI, metrik (αm) ve İngiliz (αe) büküm katsayıları; kullanılan dönüşüm konvansiyonları açıkça gösterilir.
- Ring kopu/masurası: brüt, dara ve net ağırlık; yarım kopsların tam kops ağırlığına tamamlanması için gereken ilave iplik kilogramı.
- Makine çalışmadan hedef üretim planlama (arayüzde “Hedef üretim planlama”): Rieter RING makine/aktif iğ sayısı, iplik numarası, RPM, TPM, net kops ağırlığı, hedef ve mevcut kilogram, verim ve fire senaryosuyla takım adedi, tahmini süre ve fazla üretim.
- Yalnızca Rieter RING üzerinde desteklendiği doğrulanmış özlü iplik uygulamalarında Lycra/elastan bileşen hesapları; denye/dtex/tex dönüşümü, çekim sonrası efektif tex, nihai elastan yüzdesi, bobin darasıyla net elastan ve depo kütlesinden teorik nihai iplik verimi; tüm ürün/malzeme parametreleri değiştirilebilir ve çekim oranı hız çiftinden de hesaplanabilir.
- Ölçülmüş iplik numarası/büküm sapması, CV%, ölçüm aralığı, bağıl aralık ve bin iğ-saat başına kopuş oranı; yalnızca kullanıcı tarafından girilen ölçüm verilerinden hesaplanır.
- Bilezik çevresi, iğ dönme frekansı, açısal hız ve bilezik çapındaki teorik referans çevresel hız; gerçek kopça hızı olarak yorumlanmaz.
- Kops geometrisi: ölçülen dış/çekirdek çapı ve kullanılabilir genişlikten ideal halka silindir hacmi; kullanıcı tarafından girilen görünür paket yoğunluğu ve ölçülen net kütleden tahmini kapasite/doluluk.
- Net kops iplik kütlesi ve tex değerinden teorik iplik uzunluğu; iplik uzunluğu ve tex değerinden net kütle; eşit kütle/uzunlukta farklı iplik numaralarının karşılaştırılması.
- Brüt kops ağırlığı ve masura darasından net kops kütlesi; hedef net kilogram için gereken tam kops adedi ve planlanan net kütle.
- Kaynak, formül, birim, varsayım ve sürüm izlenebilirliği.
- İplik numarası, büküm, ileri/ters çekim ve hedef üretim ekranları aynı erişilebilir formül izi bileşenini kullanır; metadata güvenli biçimde HTML'e dönüştürülür ve çevrimdışı önbelleğe alınır.

- Hedef üretim planında iplik numarası dönüşümü ve tüm kanonik hedef planı adımları formül iziyle gösterilir; son 30 hesaplama girilen senaryo değerleriyle cihazda saklanabilir ve temizlenebilir.

- İplik numarası dönüşümünde, büküm ve ileri/ters çekim hesaplamalarında her canonical hesaplama adımının formül izi, sürümü, girdileri ve kaynak durumu gösterilir.
- Hesaplama geçmişi tüm ekranlarda ortak yerel depoda tutulur; her ekran yalnızca kendi hesaplama türünü listeler ve temizler. Bir ekranın geçmişini silmek diğer hesaplama türlerinin kayıtlarını korur.
 Son 30 hesaplama cihazda çevrimdışı saklanabilir ve temizlenebilir; çekim geçmişi ileri hesapta toplam çekimi, ters hesapta gerekli ön silindir devrini ve kullanılan girdileri içerir.

## Kesin kapsam dışı
Üretim simülasyonu, eğitim platformu, canlı fabrika/ERP yönetimi; diğer üreticiler ve makine aileleri; open-end/rotor, air-jet, ayrı compact makine ailesi, dokuma, örme, boya/terbiye; stok, sipariş, kalite, bakım veya canlı fabrika yönetimi; elektrik, güç ve enerji hesaplamaları.

## Doğruluk kuralları
- Bütün hesaplamalar tek ortak hesaplama motoru üzerinden yürütülür.
- Formüller, birimler, varsayımlar, sürümler ve kaynaklar izlenebilir olmalıdır.
- OCR/PDF ile çıkarılan teknik parametreler uzman onayı olmadan hesaplamalarda etkinleştirilmez.
- Teorik üretim, açıkça tanımlanmış senaryo üretimi ve ölçülmüş gerçek üretim birbirinden ayrılır.
- Makine modeli ve opsiyon konfigürasyonu doğrulanmadan hız, çekim veya ayar limiti önerilmez.
- Fitil bobini bitiş süresi kesintisiz çalışma varsayımına dayalı teorik tahmindir; duruş, kopuş, ekleme, bobin değişimi ve atık kendiliğinden varsayılmaz.
- Kops zarf hacmi ideal geometrik yaklaşımdır; görünür paket yoğunluğu kullanıcı girdisidir. Sarım yapısı, sarım uzunluğu veya makineye özgü paket oluşumu tahmin edilmez.

## Uygulama ve çevrimdışı kullanım
RINGTEX web sürümünü ve yerel Android uygulamasını aynı hesaplama kaynak kodundan üretir. Capacitor 8, Android uygulama kabuğunu sağlar; `npm run build:web` web kaynaklarını `www/` içine hazırlar, `npx cap add android` Android projesini oluşturur ve `npx cap sync android` web dosyalarını yerel projeye aktarır. `www/` ve `android/` derleme çıktıları kaynak depoda tutulmaz. Android CI her committe yerel debug derlemesini doğrular.

Web sürümü, kurulumdan sonra çevrimdışı kullanılabilen bir PWA olarak da çalışır. İlk açılışta uygulama HTTPS üzerinden yüklenmeli ve service worker önbelleğinin kurulması beklenmelidir. Sonraki açılışlarda ana ekran, hesaplama arayüzü ve önbelleğe alınan tüm hesaplama modülleri internet olmadan kullanılabilir. Tarayıcıdan ana ekrana ekleme/uygulama yükleme seçeneği desteklenir. `file://` üzerinden doğrudan açılış service worker desteği sağlamaz.

Uygulama yalnızca Rieter RING ring iplik hesaplamalarına odaklanır. Soru-cevap ve genel amaçlı yapay zekâ modülü ürün kapsamı dışındadır. Tüm ekranlar mevcut canonical Rieter RING hesaplama motorunu kullanır.

## Geliştirme ve doğrulama
- `npm install`: JavaScript ve Capacitor bağımlılıklarını kurar.
- `npm test`: çekirdek, ekran, bütünlük ve çevrimdışı kaynak testlerini çalıştırır.
- `npm run build:web`: web kaynaklarını Capacitor `www/` klasörüne hazırlar.
- `npx cap add android`: ilk yerel Android projesini oluşturur.
- `npx cap sync android`: web kaynaklarını Android projesine aktarır.
- `cd android && ./gradlew assembleDebug`: Android debug APK derlemesini yapar.
- `cd android && ./gradlew bundleRelease`: imzalama anahtarı olmadan Android release AAB paketleme yapılandırmasını doğrular; bu çıktı imzalı dağıtım paketi değildir.

CI, hesaplama testlerini, Android debug APK derlemesini, imzasız release AAB paketlemesini ve emülatör duman testini birlikte doğrular. Dağıtıma hazır imzalı sürüm için ayrı ve güvenli Android imzalama yapılandırması gerekir.

- İki farklı net kops ağırlığında aynı hedef kg için gereken kops adedini ve planlanan net miktarı A/B karşılaştırma.

- Yerel hesaplama geçmişi kayıtları ISO tarih, metin uzunluğu, sayısal değer ve iç içe girdi doğrulamasından geçirilir; bozuk kayıtlar listelenmez. Girdi anlık görüntüleri derin dondurulur. Depolama erişimi veya kayıt başarısızlığı ilgili ekranda açıklanır.


## Android edge-to-edge ve klavye yapılandırması

Capacitor Android bağımlılıkları 8.6.2 sürümüne sabitlenmiştir. Android 15+ kenardan kenara ekran davranışı için `SystemBars` yapılandırması `insetsHandling: native` ve `initialViewportFitValueHint: cover` kullanır; uygulamanın CSS güvenli alanları standart `env(safe-area-inset-*)` değerlerinden alır. Android projesi oluşturulduktan sonra `npm run cap:sync` komutu, ana etkinliğe `windowSoftInputMode=adjustResize` ayarını idempotent biçimde uygular ve `applicationId` değerinin `com.ringtex.app` olduğunu doğrular. CI aynı yapılandırma adımını her Android derlemesinde çalıştırır.
