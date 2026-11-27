# BURTEKS-AI — Kalıcı Proje Durum / İş Akışı

Bu dosya bağlam kaybını azaltan çalışma sözleşmesidir. Teknik aşama geçmişinin kaynağı `docs/PROJE_DURUMU.md`; yeni aşama belgeleri `docs/stage-*.md` biçiminde tutulur.

## Değişmez kapsam
- Tekstil eğitimi, teknik referans, teorik hesaplama/simülasyon ve AI teknik öğretmeni.
- Gerçek fabrika stok/sipariş/üretim/kalite/bakım/personel kayıtları, canlı bağlantılar ve makine kontrolü yok.
- Kaynak izlenebilirliği; doğrulanmamış teknik bilgi doğrulanmış gibi sunulmaz.
- Nihai kararlı Android sürümü hedeflenir; ara ZIP/APK teslim edilmez.

## Güncel doğrulanabilir durum
- Stage 546: Akademi eski assessment/quiz API'leri core validator/scorer, declarations, catalog data, contract tests, ilgili CSS ve README açıklamasından koordineli olarak kaldırıldı. Ders ilerleme ve kurs doğrulama korunuyor. Test/CI/Android doğrulaması pending.

- Stage 545: Legacy Akademi değerlendirme API bağımlılıkları tespit edildi: core validator/scorer, declarations, catalog import/data, backend contract tests ve CSS. Tek atomik temizleme öncesi envanter kaydedildi; test/CI/Android doğrulaması pending.

- Stage 544: Akademi soru-cevap pedagojisinin katalog/core/render/test katmanlarına tutarlılık denetimi için kontrollü teknik plan kaydedildi; eski değerlendirme API'leri bağımlılık taraması yapılmadan kaldırılmayacak. Test/CI/Android kabulü pending.

- Stage 544: Akademi soru-cevap pedagojisinin katalog/core/render/test katmanlarına tutarlılık denetimi için kontrollü teknik plan kaydedildi; eski değerlendirme API'leri bağımlılık taraması yapılmadan kaldırılmayacak. Test/CI/Android kabulü pending.

- Stage 541: local assistant message processor connects prompt UI to formula engine for Ne/Tex, yarn length, width conversion, GSM and glossary lookup; live AI/CI/device validation pending.
- Stage 540: unified assistant-style home screen, prompt entry and local keyword tool-routing prototype integrated; live LLM/backend orchestration and CI/device acceptance pending.
- Stage 539: 11 kavramsal eğitim bağlantısı, Teknik Bilgi Merkezi render ve sözleşme kontrolü eklendi; CI/test kabulü pending.
- Depo: `xsiberx7/BURTEKS-AI`.
- Son GitHub kaynaklarından görülen aşama: Stage 537 — üniversite/üretici eğitim kaynak aday kataloğu ve Teknik Bilgi Merkezi entegrasyonu (CI/test kabulü beklemede).
- Stage 523 emülatör başlangıç smoke testi, Stage 532 CI düzeltmesi ve diğer sonraki aşamalar dokümante edilmiş.
- Android workflow dosyasında paket metadata kontrolü `0.3.78-dev` / versionCode `72` istiyor; bu, `docs/PROJE_DURUMU.md` üst özetindeki Stage 522 / 0.3.72 / code66 ile uyumsuz. Bu tutarsızlık doğrulanmadan sürüm/Stage PASS ilan edilmemeli.
- Stage 532 dokümanına göre Stage 530 debug/release build PASS, emülatör testleri başlatılamadı; Stage 531 backend PASS, Android rerun ve APK doğrulama beklemede.
- Combined status sorgusunda 42f2ab1 commit için status kaydı dönmedi; CI başarısı bununla doğrulanmış sayılmaz.

## İlerleme / engeller
- [x] Kapsam ve teslim sınırları.
- [x] Bölümlü geliştirme, diff incelemesi, test kanıtı ve durum kaydı protokolü.
- [x] Stage 523 smoke test belgesi ve Stage 532 emülatör CI düzeltme belgesi mevcut.
- [x] Stage 534: durum üst özeti ve app/Gradle/workflow sürüm metadata'sı uzlaştırıldı (dokümantasyon; CI kabulü pending).
- [ ] Stage 532 sonrası emülatör CI rerun ve APK içerik doğrulaması kanıtı alınsın.\n- [x] Stage 536: bakım/temizlik ve laboratuvar DRAFT eğitim kursları Akademi katalog/render katmanına bağlandı; test çalıştırılması beklemede.\n- [x] Stage 537: üniversite ve Rieter kaynak adayları kataloğu Teknik Bilgi Merkezi'ne entegre edildi; içerik doğrulaması ve test çalıştırılması pending.
- [x] Stage 538: 12 ailelik eğitim referans haritası katalog, ekran, offline cache ve sözleşme testiyle entegre edildi; CI/QA kabulü pending.
- [ ] Fiziksel cihaz kabulü, teknik içerik uzman incelemesi, gerçek model/publisher güvenlik kapıları, release imzalama ve paketleme.

## Her aşama protokolü
1. Önce bu dosyayı, teknik durum belgesinin üst özetini, README, ilgili kod/test/workflow, commit ve CI kanıtlarını incele.
2. Tek aşamada küçük, mantıksal bir hedef seç ve gerçek dosyalarda uygula; erişim yoksa bunu açıkça belirt.
3. İlgili test/derleme/statik kontrolleri çalıştır; çalıştırılmayan teste PASS deme.
4. Diff üzerinden güvenlik, kapsam, import, sürüm, test ve regresyon incelemesi yap; hataları aşama tamamlanmadan düzelt.
5. Aşama, değişen dosyalar, testler, kanıt ve engelleri `docs/stage-*.md` ile ana durum özetine kaydet. Stage ve sürüm numarası kaynaklarla tutarlı olmalı.
6. Bir sonraki küçük hedefe ilerle; sohbet dışı arka plan çalışması veya sahte başarı iddiasında bulunma.
7. Ara APK/ZIP/dosya teslim etme; yalnızca final kabul tamamlandığında final paketini teslim et.

## Aşama raporu
- Stage / sürüm:
- Amaç:
- Değişiklikler:
- Testler/inceleme:
- Sonuç: PASS / FAIL / BEKLEMEDE (kanıtla):
- Risk/engel:
- Durum tablosu:
- Sıradaki hedef:

Yeni sohbet veya kesintide önce bu dosyayı ve ana teknik durum belgesini kontrol et; eski sohbet tahminleri yerine repo/test/CI kanıtını önceliklendir.


## Stage 542 — Genişletilmiş hesaplama ve eğitim sunumu
- Formula Engine: denye/Tex/dtex, TPM/TPI dönüşümleri ve teorik karışım kütlesi.
- Asistan yerel metin işlem katmanı yeni hesap sorgularını tanıyacak şekilde genişletildi.
- Akademi içindeki quiz/soru-cevap biçimli ders değerlendirme görünümü kaldırıldı; dersler anlatım ve içerik odaklıdır. Teknik soru-cevap/öğretmen modülü korunmuştur.
- Cache v23.
- Test/CI/Android cihaz doğrulaması bu değişiklikte çalıştırılmadı.


## Stage 543 — Akademi soru-cevap pedagojisi kararı ve ekran temizliği
- Akademi eğitim yöntemi soru-cevap etkileşimi, öğretici açıklamalar, örnekler ve ipuçları olarak belirlenmiştir.
- Test, sınav, çoktan seçmeli değerlendirme ve quiz pedagojisi Akademi kapsamından çıkarılmıştır.
- Render ekranında kalmış eski `assessmentForms` referansı kaldırıldı; önceki aşama raporunun UI kaldırma iddiasıyla kod eşleşmesi düzeltildi.
- Teknik öğretmen / teknik soru-cevap aracı korunur.
- Kod GitHub'a kaydedildi; test, CI ve Android cihaz kabulü bu aşamada çalıştırılmadı.


## Stage 544 — Konuşmalı giriş, dosya ekleme ve ses etkileşimi
- Ana asistan giriş alanı konuşmalı kompozitör biçimine dönüştürüldü: yazı, dosya seçimi, mikrofonla konuşmayı yazıya çevirme ve yanıtı seslendirme kontrolleri.
- Tarayıcı destekliyorsa Türkçe Speech Recognition ve Speech Synthesis kullanılır.
- TXT/MD/CSV/JSON metin dosyaları sınırlı boyutta yerel bağlama alınır; diğer dosya türleri seçilip gösterilir, ancak PDF/görsel/Office içerikleri henüz analiz edilmez.
- Bu entegrasyon Gemini servisine bağlanmaz; mevcut yerel işlemciyle çalışır. Canlı model / multimodal analiz entegrasyonu pending.
- Service Worker cache v24. CI, test ve Android cihaz doğrulaması pending.
\n\n## Stage 545 — Geniş dosya ekleme deneyimi\n- Dosya seçicide tür sınırlaması kaldırıldı; kullanıcı farklı dosya türlerini seçebilir.\n- Sürükle-bırak, dosya listesi, dosya başına kaldırma ve dosya metadata bağlamı eklendi.\n- Sınırlı TXT/MD/CSV/JSON metin çıkarımı devam ediyor; PDF, görsel, Office ve diğer dosya içeriklerinin multimodal analizi servis entegrasyonu bekliyor.\n- Service Worker cache v25; test ve cihaz doğrulaması yapılmadı.\n

## Stage 546 — Dosya metin çıkarımı katmanı
- TXT, MD, CSV, JSON, XML, HTML ve RTF için sınırlandırılmış yerel metin çıkarımı modülü.
- 1,5 MB dosya sınırı ve 12.000 karakter metin sınırı; JSON normalize, HTML/RTF temel temizleme.
- Dosya durumları kullanıcıya raporlanır; genel AI/multimodal analiz backend'i yok.
- Service Worker cache v26; test ve cihaz doğrulaması pending.


## Stage 547 — Dosya türü sınıflandırma
- MIME ve uzantı bazlı kategoriler (image/PDF/document/spreadsheet/presentation/text/other).
- Asistan dosya context'ine kategori bilgisi ekler; sınıflandırma içerik analizinin yerine geçmez.
- Cache v27; test/CI/Android doğrulaması pending.


## Stage 548 — PDF analiz sınırı ve kullanıcı bildirim altyapısı
- PDF ekleri metin dosyası gibi yanlışlıkla okunmaya çalışılmayacak; ayrı `pdf-pending` durumu döndürülür.
- Dosya context etiketinde sınıflandırma kategorisi de görünür olacak; PDF içeriği analiz edilmiş gibi davranılmaz.
- PDF metin çıkarımı için uygun kütüphane/yerel paketleme ve lisans/çalışma zamanı uyumluluğu incelenmeden bağımlılık eklenmedi.
- Service Worker cache v28.
- Test/CI/Android cihaz doğrulaması bu aşamada çalıştırılmadı; kod GitHub refetch ile kontrol edilecek.


## Stage 549 — PDF metin çıkarımı ve test entegrasyonu
- PDF dosyaları için sınırlı, best-effort yerel metin çıkarımı: temel Tj/TJ string operatörleri; bazı FlateDecode stream'leri Web Streams `DecompressionStream` desteği varsa açılır.
- 1,5 MB dosya ve 12.000 karakter sınırı korunur; geçersiz, boş/taranmış veya desteklenmeyen PDF durumları açıkça raporlanır.
- Node testleri sınıflandırma, TXT çıkarımı, basit PDF metin stream'i, invalid/boş PDF ve boyut sınırını kapsar; workflow'da çalıştırılacak.
- CI Android workflow'una Node test adımı eklendi; cache v29.
- PDF tam uyumlu parser/OCR değil: font kodlamaları, sayfa sıralaması, gelişmiş filter'lar ve taranmış PDF'ler destek garantisi dışında.


## Stage 550 — Kamera ile belge yakalama ve deneysel OCR
- Ana sohbet girişine Android uyumlu `capture=environment` belge fotoğrafı seçimi eklendi; fotoğraf dosya eki olarak mevcut işleme hattına girer.
- Görsel metin çıkarımı, tarayıcı `TextDetector` API'si destekleniyorsa deneysel olarak kullanılır; OCR API bulunmayan cihazlarda açık `image-ocr-unavailable` durumu döndürür.
- Çıkarılan metin 12.000 karakterle sınırlandırılır; 1,5 MB dosya sınırı korunur.
- Cache v30. API desteği cihaz/tarayıcıya bağlı; Android cihaz testi ve OCR doğruluğu henüz kabul edilmedi.


## Stage 551 — Kamera/OCR entegrasyon kontrolü ve sözdizimi düzeltmesi
- Önceki aşamada kamera dosya seçimi ve deneysel TextDetector OCR akışı mevcut.
- Kaynak incelemesinde `main.js` içinde kamera change listener öncesinde literal `\\n` karakterlerinin JavaScript satırına yazıldığı ve Service Worker dosya listesinde aynı biçimde bozuk satır bulunduğu saptandı; gerçek satır sonlarıyla düzeltildi.
- Service Worker cache v31.
- Bu aşamada Android OCR motoru (Tesseract.js vb.) eklenmedi; depoda package.json ve bilinen Android CI workflow yolu bulunamadı. Gerçek OCR motoru ve cihaz doğrulaması sonraki entegrasyon gerektirir.


## Stage 552 — OCR sağlayıcı adaptörü
- Görsel OCR akışına `window.BURTEKS_OCR.recognize(file)` biçiminde opsiyonel native host köprüsü eklendi; köprü yoksa tarayıcı TextDetector fallback'i korunur.
- Sonuç metni 12.000 karakterle sınırlandırılır; hata/boş sonuç durumları yönetilir.
- Bu commit bir OCR motoru veya Android ML Kit/Tesseract bağımlılığı içermez. Native köprü henüz uygulama kabuğunda sağlanmadığından gerçek cihaz OCR'si aktif kabul edilmez.
- Otomatik test/Android build doğrulaması bu aşamada çalıştırılmadı.


## Stage 553 — Office belge çıkarımı
- Yerel ZIP okuyucu eklendi; sıkıştırılmamış ZIP ve tarayıcıda desteklenen DEFLATE-RAW girdileri açılır.
- DOCX ve ODT metin paragrafları; XLSX hücreleri (temel sharedStrings desteği) ve ODS içerik XML'i; PPTX slaytları ve ODP içerik metni çıkarılır.
- 1,5 MB dosya / 12.000 karakter sınırı geçerlidir. Desteklenmeyen ZIP sıkıştırma yöntemi veya bozuk Office paketi açık okuma hatası döndürür.
- Bu, tam Office uyumlu görüntüleyici değildir: biçimlendirme, grafikler, gömülü nesneler, makrolar, formül hesaplama, tüm sayfa ilişkilendirmeleri ve gelişmiş XML durumları destek garantisi dışında.
- Otomatik test, gerçek dosya fixture testi ve Android WebView doğrulaması henüz çalıştırılmadı. Service Worker cache v33.


## Stage 554 — Office çıkarım regresyon testleri
- Node `node:test` test paketine gerçek ZIP merkez dizini ve DEFLATE-RAW içeriği üreten fixture yardımcıları eklendi.
- DOCX paragraf çıkarımı, XLSX sharedStrings/sayısal hücre çıkarımı ve bozuk Office ZIP hata yönetimi için regresyon testleri eklendi.
- XLSX inline string hücreleri ve sharedStrings içindeki birden çok metin parçası desteği iyileştirildi.
- Kaynak ve test dosyaları GitHub'dan yeniden okundu; test çalıştırma ortamı burada mevcut olmadığından test sonucu başarılı olarak raporlanmıyor. Android WebView/cihaz doğrulaması da bekliyor. Cache v34.


## Stage 555 — Dosya güvenliği ve otomatik test hattı
- Office ZIP okuyucusuna merkez dizin, yerel başlık ve dosya sınırı kontrolleri eklendi; tek bir açılmış ZIP girdisi 6 MB ile sınırlandırıldı.
- XLSX çalışma sayfası dolaşımı, sharedStrings ve inline string çıkarımı test kapsamına alındı.
- Kök `package.json` ile Node ESM test komutu tanımlandı (`npm test`); GitHub Actions `quality.yml` Node 22 üzerinde testleri çalıştıracak şekilde eklendi.
- Bu oturumda GitHub Actions çalıştırma sonucu bekleniyor; testler yerel ortamda çalıştırılmadı. Android WebView doğrulaması ve gerçek OCR motoru entegrasyonu hâlâ açık.
- Service Worker cache v35.


## Stage 556 — Android ML Kit OCR bağlantısı
- Android uygulamasına paketlenmiş ML Kit Latin metin tanıma bağımlılığı eklendi (`com.google.mlkit:text-recognition:16.0.1`); Türkçe Latin karakterli metinler için cihaz içi OCR yolu hedeflenir.
- `MainActivity` içine yalnızca güvenilir WebView origin'inden çağrılabilen `AndroidOcrBridge` eklendi. Görsel verisi boyut sınırıyla Base64 olarak alınır; OCR işlemi ayrı executor üzerinde yürütülür ve sonuç güvenli JSON olayıyla JavaScript'e döndürülür.
- Web dosya işlemcisi Android köprüsünü kullanır; görseli en fazla 1800 px uzun kenara ölçekleyip JPEG olarak aktarır. Tarayıcı `TextDetector` yalnızca alternatif fallback olarak korunur.
- OCR köprüsü, Gradle bağımlılığı ve JS bağlantısı için statik sözleşme testi eklendi. Android CI dosyasındaki hatalı kaçışlanmış test adımı gerçek YAML satırlarına dönüştürüldü ve `npm test` adımı eklendi.
- ZIP okuyucusundaki hatalı literal satır sonu onarıldı. Service Worker cache v36.
- **Doğrulama:** GitHub commit'leri oluşturuldu; bu oturumda Gradle build, Android emülatör/cihaz OCR kalite testi veya GitHub Actions başarı sonucu gözlenmedi. PDF sayfalarını OCR ile tarama bu aşamada henüz yoktur.

## Arayüz tasarım kararı — onaylandı
- Kullanıcının onayladığı ana ekran konsepti BURTEKS-AI için görsel tasarım referansı olarak korunacaktır.
- Görsel kimlik: koyu lacivert ana zemin, turkuaz/mavi vurgu renkleri, tekstil ipliği/kumaşı teması, yüksek okunabilirlik ve mobil öncelikli kart düzeni.
- Ana ekran hiyerarşisi: markalı üst başlık; tekstil temalı AI öğretmeni karşılama alanı; Tekstil Akademisi, Teknik Bilgi Referansı, Hesaplama Laboratuvarı, Dosya Analizi, Kamera ile Belge Oku ve Sesli Soru modül kartları; sohbet kompozitörü; Ana Sayfa/Akademi/Geçmiş/Favoriler/Daha Fazla alt navigasyonu.
- Sohbet kompozitöründe metin girişi, dosya ekleme, kamera/galeri ve mikrofon kontrolleri tasarım hedefidir; her kontrol yalnızca gerçek işlevi uygulandığında aktif kabul edilir.
- Yeni ekranlar aynı renk, tipografi, kart, ikon ve boşluk sistemini izlemeli; ana ekranın görsel dili kullanıcı onayı olmadan keyfî biçimde değiştirilmemelidir.
- Referans görsel bir konsept/mockup'tır; mevcut çalışan uygulama ekranı veya tamamlanmış UI uygulaması olarak sunulamaz. Android/WebView ekranlarına gerçek entegrasyon ve cihaz uyarlaması ayrıca uygulanıp test edilecektir.


## Stage 557 — Android PDF sayfa OCR
- Android WebView köprüsüne güvenilir uygulama origin'i ile sınırlandırılmış `recognizePdfBase64` metodu eklendi. PDF geçerlilik kontrolü ve 4 MB native sınırı uygulanır; geçici dosya işlem sonunda silinir.
- Android `PdfRenderer` ilk 10 sayfayı en fazla 1600 px uzun kenarla render eder; paketlenmiş ML Kit Latin OCR sayfaları sırayla işler ve toplam metni 12.000 karakterle sınırlar.
- JavaScript PDF ekleri Android köprüsü varsa sayfa OCR yolunu kullanır; köprü bulunmadığında mevcut sınırlı PDF metin akışı çıkarıcısı fallback olarak korunur. İstek/yanıt özel event ve zaman aşımı ile eşleştirilir.
- PDF köprüsü, renderer, sayfa sınırı ve JS bağlantısı için statik sözleşme regresyon testi eklendi. Service Worker cache v37.
- Değişiklikler GitHub main'e kaydedildi. Bu oturumda Node testleri, Gradle derlemesi, Android emülatör/cihaz çalıştırması veya gerçek PDF OCR doğruluğu çalıştırılmadı; bunlar başarılı ilan edilmez. PDF renderer cihaz API uyumluluğu ve ML Kit OCR kalitesi kabul testleri beklemededir.


### Stage 557 CI doğrulama güncellemesi
- GitHub Actions Code quality çalıştırması `45151901799`, kaynak commit `f64efc6cb2facb96fd40a34b1a9ac61e18c31d1d` üzerinde başarıyla tamamlandı; Node testleri geçti.
- Android CI çalıştırması `45151901449` içinde dosya işlemci/OCR köprü test adımı başarıyla geçti. Son kontrol anında Android SDK kurulumu sürüyordu; Gradle derleme ve emülatör sonucu henüz kesinleşmemişti.


## Stage 558 — CI sözleşmeleri ve eğitim kapsamı
- Ana asistan ekranındaki açıklama, BURTEKS-AI'nin canlı fabrika yönetimi, stok veya üretim kaydı tutmadığını; eğitim, teknik referans ve teorik simülasyon sunduğunu açıkça belirtir.
- Akademi otomatik sözleşme testleri, sınav/puanlama arayüzü beklentilerinden arındırıldı ve akademinin açıklayıcı eğitim içeriği olduğu doğrulanacak şekilde yenilendi. Bu, bağlayıcı kapsamla uyumludur: quiz/sınav yoktur.
- Formül kataloğu sözleşme testi güncel üç desteklenen formülü (`denier_conversion`, `twist_conversion`, `blend_mass_candidate`) kapsayacak şekilde güncellendi.
- GitHub Actions Code quality çalıştırması `45152229457` başarıyla tamamlandı. Backend CI `45152229426` TypeScript derlemesi ve backend testleri dahil başarıyla tamamlandı.
- Android CI `45152229366` son kontrol anında Android SDK kurulum adımındaydı; Gradle ve emülatör sonuçları henüz kesinleşmedi. Bu nedenle Android derlemesi başarılı ilan edilmez.


## Stage 559 — Android CI düzeltmesi ve onaylı görsel tema
- Android Gradle test bağımlılığındaki Espresso Maven grup adı düzeltildi: `androidx.test.espresso:espresso-core:3.6.1`. Önceki Android CI'da debug/release APK derlemeleri başarılıydı; emülatör aşaması yanlış `androidx.espresso` grup yolundan bağımlılık aranması nedeniyle başlamamıştı.
- Android smoke testindeki Akademi etkileşim testi, kaldırılmış quiz/sınav arayüzünü aramak yerine ders ilerleme etkileşimini ve sınav bulunmaması kapsamını doğrulayacak şekilde yenilendi.
- Kullanıcının onayladığı koyu lacivert + turkuaz tekstil-teknoloji tasarım dili gerçek web uygulama CSS'ine uygulandı: karanlık arka plan, kontrastlı kartlar, asistan giriş alanı, teknik modül kartları ve alt gezinme.
- Service Worker cache v38'e yükseltildi.
- Bu commitler için yeni GitHub Actions sonuçları henüz bekleniyor. Android emülatör ve fiziksel cihaz kabulü başarılı ilan edilmez; uygulama sürüm numarası bu görsel aşamada değiştirilmedi.
- Ara APK/ZIP teslim edilmez.


Stage 560 — Android OCR yaşam döngüsü güvenliği
- Android OCR TextRecognizer lazy delegate üzerinden yönetiliyor; OCR hiç kullanılmadıysa Activity kapanırken gereksiz motor başlatılmıyor.
- Görsel OCR, ML Kit işlemi tamamlanana kadar tek OCR executor üzerinde bekleniyor; bitmap her durumda finally bloğunda serbest bırakılıyor. PDF OCR zaten aynı executor üzerinde Tasks.await ile sıralı çalışıyor.
- TextRecognizer kapatma işi, kuyruktaki OCR işlemlerinden sonra aynı executor'a ekleniyor ve executor orderly shutdown ile kapatılıyor. Activity kapanışından sonra OCR sonuçlarının WebView'e gönderilmesi engelleniyor.
- Android wrapper contract testine OCR lazy-init, await, bitmap temizliği ve teardown sıralaması kontrolleri eklendi.
- Stage 559 CI'da Node code quality ve backend başarılı; Android SDK kurulumu, debug ve release derlemeleri başarılıydı. Yeni OCR lifecycle commitinden önceki emülatör testi daha yeni commit tarafından iptal edildi; bu nedenle emülatör sonucu henüz yok.
- Ara APK/ZIP teslim edilmez; fiziksel cihaz doğrulaması yapılmadı.


## Stage 561 — Android yerel Türkçe sesli giriş
- Android WebView'e `AndroidSpeechBridge` eklendi. Kullanıcı mikrofon düğmesine bastığında `RECORD_AUDIO` izni ilk kullanımda istenir; izin yoksa tanıma başlatılmaz.
- Android `SpeechRecognizer` Türkçe (`tr-TR`) tanıma isteğiyle kullanılır. Başlatma, sonuç, hata, izin reddi ve iptal durumları güvenli uygulama kökenine özel `burteks-ai-speech-result` olayıyla web katmanına iletilir.
- Web arayüzü önce mevcut Web Speech API'yi kullanır; desteklenmiyorsa Android yerel köprüsüne düşer. Sonuçlar sohbet giriş alanına aktarılır. Ses yalnızca kullanıcının açık eylemiyle başlar; sürekli/arka plan dinleme yoktur.
- Manifest'e mikrofon çalışma zamanı izni ve Android 11+ konuşma tanıma servisi görünürlüğü eklendi.
- Android sistem konuşma tanıma hizmetinin ağ gereksinimi olabilir; bu özellik çevrimdışı konuşma tanıma olarak sunulmaz. Uygulama ses kaydı saklamaz.
- Android wrapper contract testleri izin, dil, köprü ve UI bağlantısını kontrol edecek şekilde genişletildi. Service Worker cache v39.
- CI sonuçları yeni commitlerde bekleniyor; emülatör ve fiziksel cihaz mikrofon testi henüz yapılmadı.
- Ara APK/ZIP teslim edilmez.


## Stage 562 — Android doğrudan kamera çekimi
- Sohbet ekranındaki `capture="environment"` belge girişi artık Android WebView dosya seçici tarafından yakalanıyor; Android tarafında uygun görüntü yakalama isteği için sistem kamera uygulaması doğrudan açılıyor.
- Çekim dosyası uygulamanın özel cache alanında oluşturuluyor ve yalnızca `FileProvider` üzerinden paylaşılabiliyor. Paylaşılan URI için okuma/yazma izinleri kamera uygulamasına geçici olarak veriliyor; uygulama dışına açık dosya yolu sunulmuyor.
- Başarılı çekimde URI WebView dosya seçici callback'ine veriliyor ve mevcut dosya işleme/OCR hattına giriyor. İptal veya başarısızlıkta geçici dosya siliniyor; etkinlik kapanırken bekleyen çekim ve callback temizleniyor.
- Kamera uygulaması bulunamazsa genel Android dosya seçiciye geri dönüş korunuyor. Uygulama kendi kamera iznini istemiyor; çekimi harici kamera uygulaması yaptığı için izin o uygulama tarafından yönetiliyor.
- Manifest'te kamera intent görünürlüğü ve özel FileProvider tanımı eklendi; XML yolları yalnızca `cache/camera/` ile sınırlandı.
- Android kamera köprüsü ve UI bağlantısı için statik sözleşme testi eklendi. Android build/emülatör ve gerçek cihaz kamera doğrulaması CI sonucu bekleniyor.
- Ara APK/ZIP teslim edilmez.


## Stage 563 — Android yerel Türkçe yanıt seslendirme
- Android WebView'e `AndroidTtsBridge` eklendi; yanıt metni yalnızca kullanıcı seslendirme düğmesine bastığında Android `TextToSpeech` motoruna aktarılır.
- Seslendirme Türkçe (`tr-TR`) dil ayarıyla çalışır; metin 4.000 karakterle sınırlandırılır, yeni istek önceki konuşmayı kuyruktan çıkarır ve kullanıcı aynı düğmeyle durdurabilir.
- Başlatma, tamamlanma, hata ve durdurma durumları istek kimliğiyle WebView'e bildirilir. Ekran kapanırken TTS durdurulur ve motor kapatılır; arka planda otomatik konuşma yoktur.
- Android TTS hizmeti için paket görünürlüğü sorgusu eklendi. Tarayıcı ortamında mevcut `speechSynthesis` yedeği korunur.
- Android TTS köprüsü, Türkçe dil, karakter sınırı, durdurma ve yaşam döngüsü temizliği için statik sözleşme testi eklendi. Service Worker cache v40'a yükseltildi.
- Android emülatör/cihazda gerçek ses çıkışı, ses motoru bulunabilirliği ve telaffuz kalitesi ayrıca doğrulanmalıdır; statik test tek başına gerçek ses üretimini kanıtlamaz.
- Ara APK/ZIP teslim edilmez.


## Stage 564 — Güvenli çevrim içi kullanıcı sohbeti altyapısı
- Ana gezinmeye Sohbet alanı eklendi. Hesapla giriş/kayıt, görünen ad ve benzersiz kullanıcı adı, yalnızca bilinen kullanıcı adına iletişim isteği, istek kabul/red, onaylı kişilerle birebir mesajlaşma, engelleme ve mesaj bildirimi arayüzü eklendi.
- Sohbet istemcisi Supabase JS `2.91.0` sürümüne sabitlendi. Anlık bildirimler private Realtime Broadcast kanalından gelir; olay gövdesi yalnızca opak mesaj kimliği taşır. İstemci mesaj metnini ayrıca RLS denetimli sorguyla alır; böylece kanal yetki önbelleği güncellenene kadar açık kalsa bile engellenen kişinin yeni mesaj metnini alması engellenir.
- `supabase/migrations/20261123000100_secure_learning_chat.sql` şeması profiller, istekler, arkadaşlık, birebir konuşmalar, mesajlar, engelleme ve raporlama tablolarını; RLS politikalarını; sunucu tarafı istek/mesaj hız sınırlarını ve veritabanı kaynaklı Broadcast tetikleyicisini tanımlar.
- Açık kullanıcı dizini, herkese açık oda, anonim sohbet, dosya/fotoğraf/konum paylaşımı yoktur. Kullanıcı yalnızca kullanıcı adını zaten bildiği kişiye istek gönderebilir. Mesaj metni 1.000 karakterle sınırlıdır; 1 dakikada 8, günde 300 mesaj sınırı veritabanında uygulanır.
- `chat-config.js` yalnızca public Supabase URL ve publishable key için boş şablondur. Secret/service-role anahtarı istemciye konulmaz. CSP, sabitlenmiş SDK kaynağı ve Supabase HTTPS/WSS uçlarıyla sınırlandı; Service Worker cache v41.
- Gerçek çevrim içi kullanım için Supabase projesi oluşturulmalı, migration uygulanmalı, Realtime public access kapatılmalı ve public proje bilgileri `src/app/chat-config.js` dosyasına girilmelidir. Bu bağlantı bilgileri bu çalışma ortamında mevcut olmadığından canlı sohbet bağlantısı henüz kurulmuş değildir.
- CI/test/Android derlemesi ve gerçek iki hesapla uçtan uca sohbet doğrulaması beklemede. Ara APK/ZIP teslim edilmez.


## Stage 563 — Güvenli birebir çevrim içi sohbet modülü (entegrasyon aşaması)
- Supabase tabanlı e-posta doğrulamalı hesap, kullanıcı adıyla kişi bulma, iletişim isteği/ kabul, birebir konuşma ve anlık bildirim altyapısı eklendi.
- RLS, private Realtime, engelleme, mesaj bildirme, mesaj ve iletişim isteği hız sınırları migration içinde tasarlandı; migration gerçek Supabase ortamında uygulanıp güvenlik testleri yapılmadı.
- Mesaj metni yalnızca üye ve aktif ilişki koşullarıyla okunacak şekilde; Realtime bildirimi yalnızca mesaj kimliği taşır.
- `chat-config.js` proje URL ve publishable key boş bırakılmıştır; yönetici yapılandırması olmadan çevrim içi hizmet çalışmaz.
- Kurulum, gizlilik ve yayın öncesi test listesi `docs/CHAT_SETUP.md` içinde.
- Backend CI ve Code Quality CI run 45170837446 / 45170837429 başarılı. Android debug/release derleme adımı başarılı; emülatör instrumentation süreci çöktüğü için Android CI başarısız ve APK doğrulama adımı atlandı. Fiziksel cihaz testi yok.
- Sonuç: kod entegrasyonu mevcut; canlı hizmet ve Android kabulü BEKLEMEDE.

- Stage 547: Android app-shell contract test içindeki eski tekstil değerlendirme puanlama test bloğu kaldırıldı. Akademi değerlendirme kodu kaldırıldıktan sonra kalan stale test bağı temizlendi. Node/CI/Android çalışma doğrulaması yapılmadı.


## Stage 548 — Akademi ilerleme yedek bütünlüğü sözleşmeleri
- Yerel Akademi ilerleme yedeğinin dışa aktarma/temizleme/geri yükleme round-trip senaryosu sözleşme testlerine eklendi.
- Geçersiz JSON, bilinmeyen ders kimliği, desteklenmeyen yedek sürümü ve 64 KB sınırı test kapsamına alındı; başarısız import sonrası mevcut kaydın korunması kontrol ediliyor.
- Depolama yazma hatası sırasında import başarı iddiasının olmaması test edildi.
- Test kodu GitHub'a kaydedildi; testler burada çalıştırılmadı. CI ve Android doğrulaması beklemede.


- Stage 549: Akademi katalog değişimi ve ilerleme kurtarma sözleşmesi eklendi. Değişen katalogla uyumsuz ilerleme reddedilirken ham yerel kayıt korunur; eski katalogla yedekten geri dönüş testi eklendi. Otomatik migrasyon yok; test/CI/Android doğrulaması pending.


## Latest continuation checkpoint
- Stage 565: chat safety surface static review; see `docs/stage-565-chat-safety-review.md`. Deployment/moderation/age safeguards and live environment checks remain prerequisites; no live chat is configured.


## Latest continuation checkpoint
- Stage 566: service-worker offline cache manifest source contract test added. Execution and real WebView offline acceptance remain pending; see `docs/stage-566-offline-cache-contract.md`.


## Latest continuation checkpoint
- Stage 567: app route render guard, user-facing fallback and retry affordance added; static contract test added but not executed. Android/WebView validation remains pending. See `docs/stage-567-app-render-resilience.md`.


## Latest continuation checkpoint
- Stage 568: removed stale bindAcademyAssessment() invocation that could break Academy route rendering; added route/renderer/binder integration contract tests. Test execution and Android navigation acceptance remain pending. See docs/stage-568-navigation-integration-contract.md.


## Latest continuation checkpoint
- Stage 569: local technical-knowledge storage read failures now produce an explicit, non-destructive error instead of escaping as an unhandled browser exception. Added a regression test proving no write or replacement occurs during a temporary read failure. Test execution, CI, Android build and device validation remain pending. See `docs/stage-569-local-storage-read-resilience.md`.

## Latest continuation checkpoint
- Stage 570: Academy progress and local technical-knowledge writes now translate storage quota/write failures into explicit errors; tests assert previous persisted data remains unchanged on failed writes. Test execution, CI, Android build and device verification remain pending. See docs/stage-570-storage-quota-resilience.md.


## Latest continuation checkpoint
- Stage 571: Academy and Technical Knowledge local-storage failures now surface through safe text-only status messages and explicit retry actions; unavailable stores can be reacquired by rerendering the route. Contract tests were added but not executed. CI, Android build, WebView and device validation remain pending. See `docs/stage-571-storage-ui-resilience.md`.


## Latest continuation checkpoint
- Stage 572: Android technical-backup export content is staged in a bounded private cache file and its validated filename is restored through Activity saved state, allowing a pending document-picker export to survive Activity recreation without placing up to 2 MB in a Bundle. Staged files are cleaned after completion/cancellation/error and on non-configuration teardown. Knowledge backup file-picker cancellation now explicitly reports that existing drafts remain unchanged. Contract tests added/updated; Node, Gradle, Android CI, WebView and device execution remain pending. See `docs/stage-572-backup-lifecycle-resilience.md`.


## Latest continuation checkpoint
- Stage 573 branch: `stage-573-webview-dom-storage-recreation`. Android WebView DOM storage / Activity recreation contract test and device acceptance scenarios added; Akademi and Technical Knowledge Center localStorage key separation recorded. Stage detail: `docs/stage-573-webview-dom-storage-recreation.md`.
- Stage 573 code inspection confirms DOM storage enabled, WebView save/restore order and no broad storage clearing in normal Activity teardown. This is static source evidence only; Node tests, Gradle/Kotlin build, CI, WebView runtime and physical device checks remain pending. Do not call this release-ready or merge to main.
\n\n## Latest continuation checkpoint\n- Stage 574 branch: `stage-574-webview-dom-storage-instrumentation`. Added an Android instrumentation test that writes localStorage in one WebView and reads it after destroying/recreating the WebView on the same HTTPS origin. Added a Node contract asserting instrumentation wiring and the existing emulator CI task. Details: `docs/stage-574-webview-dom-storage-instrumentation.md`.\n- Tests/build/emulator have not been run in this session. GitHub Actions must be checked for actual evidence; no passing status may be inferred from test presence. Full Activity process-death and device acceptance remain pending.\n

## Latest continuation checkpoint
- Stage 575 branch: `stage-575-stage-branch-android-ci`. Android workflow now triggers on pushes to `stage-*` in addition to main/master, keeps PR targets on main/master, grants `contents: read`, and sets a 60-minute Android job timeout. Existing Node, Gradle, emulator instrumentation, and APK checks remain. A Node contract asserts this wiring. Details: `docs/stage-575-stage-branch-android-ci.md`.
- Workflow file was re-fetched and verified. Node/Gradle/emulator commands were not run in this session; no Actions run PASS evidence is available. Acceptance remains pending.


## Latest continuation checkpoint
- Stage 576 branch: `stage-576-android-ci-test-artifacts`. Android workflow now uploads Gradle unit-test/build reports and connected Android instrumentation results with `actions/upload-artifact@v4` under `if: always()`, unique run/attempt name, warning-only missing files, and 7-day retention. Contract assertions were added. Details: `docs/stage-576-android-ci-test-artifacts.md`.
- Workflow/test sources were re-fetched from GitHub. No Node/Gradle/emulator commands were executed and no Actions run PASS evidence is available; acceptance remains pending.


## Latest continuation checkpoint
- Stage 577 branch: `stage-577-ci-scope-and-secret-guard`. Android CI push runs are path-filtered to code/test/workflow inputs so docs-only commits do not trigger full emulator builds. Release keystore setup and release/model-publisher environment values are restricted to main/master; stage branches do not receive release credentials. Contract assertions cover these guards. Details: `docs/stage-577-ci-scope-and-secret-guard.md`.
- Stage 576 Actions run `45213670843` had `npm test` successful while Android SDK setup was still in progress at inspection time; Android build and instrumentation were not yet verified. Stage 577 CI result is pending.

- Latest CI evidence: Stage 576 run `45213670843` passed `npm test`, Android SDK setup, Gradle 8.9 setup, and `testDebugUnitTest assembleDebug assembleRelease`; connected instrumentation was still pending at inspection. Stage 577 run `45213932678` passed `npm test`; Android SDK setup remained in progress.


## Latest continuation checkpoint
- Stage 578 branch: `stage-578-android-emulator-evidence`. Android CI now emits a failure-tolerant JUnit XML summary in the GitHub Step Summary, including testcase, failure, error, skipped, and malformed-report counts. Contract tests cover the summary step and latest-commit concurrency policy. Details: `docs/stage-578-android-emulator-evidence.md`.
- Stage 576 run `45213670843` and Stage 577 run `45213932678` had successful Node tests, SDK/Gradle setup, and `testDebugUnitTest assembleDebug assembleRelease`; connected Android instrumentation was still running at last inspection. WebView localStorage is not yet accepted until the emulator task and its JUnit testcase report complete successfully.


## Stage 578 CI evidence follow-up — 2026-11-24
- Run 45214666804, source commit e3dd69b0f0f9f8600652a171d9c58e815131c9c6: Node contracts 12/12 PASS; JVM unit tests 38/38 PASS; debug and release assembly PASS.
- connectedDebugAndroidTest failed before executing any instrumentation testcase (Process crashed, JUnit tests=0). The WebView localStorage persistence testcase is not verified. APK content validation was skipped.
- The JUnit summary was hardened to separate JVM and instrumentation counts and fail closed on zero/missing instrumentation tests or a missing/failed WebView testcase. Emulator crash/ADB diagnostics are now archived; APK validation runs independently after a successful build. The WebView test flushes DOM storage before destroying the first instance.
- A new CI run is required; Android acceptance remains pending. Details: docs/stage-578-android-emulator-evidence.md.


## 2026-11-24 — CI follow-up after correction

- New run: 45345218331, source commit e0bb115e4b5626f2856d409513bb0868cd475fd8. The run has not completed; at the latest check the Android emulator test step remained in_progress.
- Node contract tests, Java 17, Android SDK, Gradle 8.9, and the debug/release assembly step completed successfully.
- Emulator instrumentation, JUnit summary/report upload, and independent APK validation are not yet complete. No artifact is available yet. Android acceptance remains pending.


## Node contract coverage correction — 2026-11-24
- The root npm test script only ran tests/*.test.mjs; it did not include BURTEKS-AI/backend/test/*.contract.test.mjs. The previous 12/12 result covered the root file-processor/OCR suite only.
- Android CI now runs both the root Node suite and the backend *.contract.test.mjs suite. The backend Android wrapper contracts will be considered verified only after the new CI step completes successfully.


## 2026-11-26 — Stage 578 CI yeniden inceleme ve sözleşme test düzeltmeleri

- İstenen eski depo URL'si `xsiberx7/BURTEKS-AI`, GitHub tarafından aynı repository ID `1467575707` ile kanonik `xsiberx7/RINGTEX` adresine yönlendiriliyor. İnceleme ve commit işlemleri bu kanonik depoda, aynı `stage-578-android-emulator-evidence` dalında sürdürüldü.
- Hedef run `45214666804`, commit `e3dd69b0f0f9f8600652a171d9c58e815131c9c6`, tamamlandı: Node kök testleri 12/12 PASS; Gradle JVM unit testleri 38/38 PASS; Java 17, Android SDK, Gradle 8.9 ve `testDebugUnitTest assembleDebug assembleRelease` başarılı. `connectedDebugAndroidTest` başarısız oldu; instrumentation XML `tests=0` ve `Process crashed` içeriyor. UTP logunda `ShellCommandUnresponsiveException` ve `/sdcard/Android/media/.../additional_test_output` oluşturma/temizleme izin hataları görüldü. WebView localStorage testcase'i çalışmadı; APK doğrulama adımı atlandı.
- Run 45214666804 artifact `14838784825` indirildi: dört JVM XML dosyasında 8+13+6+11=38 başarılı testcase; instrumentation XML dosyasında sıfır testcase. Eski Step Summary yalnızca toplam 38 sayısını yazıp instrumentation boşluğunu ayırt etmedi; bu rapor kabul kanıtı değildir.
- Sonraki run `45345218331` commit `e0bb115e4b5626f2856d409513bb0868cd475fd8` concurrency ile iptal edildi. JVM testleri 38/38 başarılı; emülatör testcase raporu yok; APK doğrulama adımı başarılı. İndirilen artifact `14898856394` yalnızca dört JVM XML raporu içeriyordu.
- Run `45347216150`, commit `38aea45dad811b6e66c0433526da0d343ed2e1ee`, backend Node sözleşme kümesinde 97 testten 94 PASS / 3 FAIL ile durdu. Hatalar: (1) Android wrapper sözleşme testinde fazla kaçışlanmış regex nedeniyle geçersiz regex bayrakları; (2) app-shell testinde APP_FILES regex'inin sözdizimi hatası; (3) local knowledge store testinin kullanıcıya gösterilen Türkçe hata metni yerine alttaki depolama exception metnini beklemesi.
- Minimal düzeltmeler bu dalda yapıldı: Android wrapper testindeki yeni kontroller sağlam string assertion'larına ve geçerli regex'lere dönüştürüldü (commit `2e3e8867576d5bf3c4e1a03f6744dfaf4b7aeaec`); APP_FILES manifesti başlangıç/bitiş işaretleriyle çıkarıldı, varlık yolları kontrol edildi (commit `a251727e1624b8d96b7c0a6d8bb49e350054b84a`); depolama okuma hatası testi kararlı Türkçe kullanıcı mesajını doğrulayacak şekilde düzeltildi (commit `237bc99ab0b461f3304ccf2d87c44afa1fa42942`). Uygulama çalışma zamanı veya Android WebView testi değiştirilmedi.
- Son dal ucu: `237bc99ab0b461f3304ccf2d87c44afa1fa42942`. Yeni CI run `45768565328` bu commit için oluşturuldu ancak son gözlemde `pending`, job/artifact henüz yok. Ara commit run `45768556638` iptal/başlangıç geçişinde; run `45768561695` concurrency nedeniyle iptal edildi.
- Yerel Node/Gradle/emülatör testi çalıştırılmadı. Yeni CI tamamlanana kadar sonuç **BEKLEMEDE**; WebView testcase için gerçek başarılı instrumentation JUnit kaydı olmadan Android kabulü verilmez.


## Stage 578 CI follow-up — 2026-11-27
- Run 45214666804 was completed and inspected. Its downloaded artifact contained 38 passing JVM testcases across four XML files, but the instrumentation XML contained zero testcases and Process crashed. UTP failed to create/remove its default additional output directory under /sdcard/Android/media. WebView localStorage persistence was not exercised; APK validation was skipped.
- Run 45768565328 stopped in the Node/backend contract step: root Node suite 12/12 passed, backend contract suite 215/219 passed. Four stale Android backup export assertions expected an earlier direct-write flow; the current implementation validates UTF-8 size, stages a cache file, copies it to the selected destination and deletes the staged file on picker failure.
- Commit 72b97a2 updated those contract assertions and removed the duplicate stale test. Commit e778e98 configured AndroidJUnitRunner additionalTestOutputDir to /sdcard/Download/burteks-ai-android-test-output to avoid the UTP shell permission failure; runtime effect remains unverified.
- New run 45950964070 tests commit e778e98025b362a3cf6bace0ba4252b870784001. At the latest check, Node/backend contracts and Java 17 setup passed, Android SDK setup was in progress, and Gradle/build/emulator/JUnit/APK steps were pending. Acceptance remains pending; no local test commands were run.
