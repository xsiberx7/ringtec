# Stage 611 — Model güven durumu değişince çalışma zamanı senkronizasyonu
- Model durumu yenilendiğinde yayıncı imzası artık doğrulanmıyorsa ve çevrimdışı çalışma zamanı yüklü/yükleniyor/yanıt üretiyorsa, UI eski güven durumuna dayanarak modeli kullanılabilir bırakmaz.
- Bekleyen öğretmen bağlamı temizlenir ve native model köprüsünden güvenli bellekten çıkarma istenir; işlem Android'in tekil çalışma zamanı kuyruğunda sıralanır.
- Böylece model kaldırma, bozuk/eksik dosya veya imza doğrulamasının kaybolması sonrasında eski runtime durumunun ekranda kullanılabilir görünmesi engellenir.
- Modelin yayıncı anahtarı ve imzalı model dosyası hâlâ sağlanmadığından gerçek inference kabulü kapalıdır. Kaynak sözleşme testi eklendi; CI/Android derleme ve cihaz doğrulaması sonuçları ayrıca izlenecek.

# Stage 581 — Çevrimdışı öğretmen kimliği tutarlılığı
- Android LiteRT-LM sistem talimatında kalan eski BURTEKS-AI ürün adı TEXORA-AI olarak düzeltildi.
- Android native sözleşme testine çevrimdışı öğretmenin TEXORA-AI kimliğini kullandığını doğrulayan kontrol eklendi.
- Model adayı Qwen3 1.7B INT4 ve LiteRT-LM olarak kayıtlı; dosya ve yayıncı imza anahtarı hâlâ depoda yok. Model doğrulama kapısı güvenlik nedeniyle kapalı kalıyor.
- Gerçek cihaz testi ve Android derleme kabulü beklemede.

# Stage 580 — Dosya boyutu sınırı regresyon testi
- Stage 578'de ek dosya üst sınırı 1.5 MB'tan 4 MB'a çıkarılmıştı; ilgili test eski 1.5 MB varsayımında kaldığı için son CI'da başarısız oldu.
- Test sınır örneği 4 MB üzeri dosyayı reddedecek şekilde güncellendi.
- Stage 579 uygulama kimliği ve navigasyon sözleşme güncellemeleriyle birlikte CI yeniden çalışıyor; sonuç ayrıca doğrulanacak.
- Offline AI model dosyası, imzalı manifest ve yayıncı anahtarı hâlâ yok; inference güvenli biçimde kapalıdır.

# Stage 579 — Offline AI uygunluk kapısı ve uygulama kimliği CI düzeltmesi
- Qwen3 1.7B LiteRT-LM adayının Android ön koşulları kaynak koddan tekrar incelendi: ARM64, en az 6 GB toplam RAM ve en az 3 GB boş uygulama depolaması gerekiyor. Bu eşikler gerçek inference başarısı garantisi değildir.
- Android projesinde Kotlin Android Gradle Plugin 2.3.10 ve LiteRT-LM Android 0.18.1 bağımlılığı mevcut; önceki kabul planındaki Kotlin 2.0.21 uyumsuzluk notu güncel yapılandırma için eskimiş.
- Modelin yaklaşık 932 MB dosyası, yayıncı public key ve imzalı manifest hâlâ sağlanmadı; güven kapısı fail-closed kalır ve model çalışır durumda kabul edilmez.
- Son Stage 578 backend CI koşusunda 258 testten 255'i geçti, 3'ü eski beklentiler nedeniyle başarısız oldu: PWA adı TEXORA-AI yapılandırmasıyla eşleşmiyordu, gezinme testi yedinci Hakkında rotasını kapsamıyordu ve render hata testi eski BURTEKS-AI günlük metnini arıyordu.
- PWA manifest ve uygulama kabuğu adı TEXORA-AI ile eşitlendi; gezinme ve render hata sözleşme testleri güncel davranışla eşitlendi.
- Bu aşamada test/CI yeniden çalıştırması ve Android derlemesi henüz doğrulanmadı. Fiziksel cihazda model yükleme/inference kabulü beklemede.

# Stage 543 — Akademi soru-cevap öğretim modeli
- Akademi dersleri soru-cevap etkileşimi, açıklamalar, örnekler ve gerektiğinde ipuçlarıyla öğretim biçiminde tasarlanacak.
- Quiz, test, çoktan seçmeli değerlendirme ve sınav içerikleri eğitim yönteminin parçası olmayacak.
- Stage 542'de değerlendirme görünümünün kaldırılması sonrasında render kodunda kalan eski `assessmentForms` referansı da temizlendi.
- Ayrı teknik soru-cevap / AI Teknik Öğretmen modülü korunuyor.
- GitHub kod değişiklikleri kaydedildi; test/CI/Android doğrulaması henüz çalıştırılmadı.

# Stage 539 — Kavramsal öğrenme bağlantıları
- Makine ailesi katalogları arasında 11 kavramsal öğrenme ilişkisi eklendi.
- Teknik Bilgi Merkezi ilişkileri metinsel navigasyon olarak render ediyor.
- İlişkiler üretim sırası, reçete veya işlem talimatı olarak tanımlanmıyor.
- Katalog bağlantı bütünlüğü için sözleşme testi eklendi.
- Service worker cache v20 ve yeni ilişki dosyası precache'e alındı.
- Test yürütme/CI ve Android cihaz doğrulaması pending.

# Stage 538 — Makine ailesi eğitim referans haritası
- 12 tekstil makine ailesi ve laboratuvar/test kategorisi eğitim dizini oluşturuldu.
- Her kategori kaynak adayı kimliklerine yönlendirildi; kaynak eşleşmeleri DRAFT olarak açıklandı.
- Teknik Bilgi Merkezi ekranında aile düzeyi özetleri ve inceleme durumu görüntüleniyor.
- Belirli model bileşeni, operasyon, bakım talimatı veya periyot iddiası üretilmedi.
- Service worker cache v19 ve yeni katalog precache'e eklendi.
- Sözleşme testi yazıldı; bu turda çalıştırma/CI kanıtı elde edilmedi.
- Android/cihaz doğrulaması pending.

# TEXORA-AI

## Stage 540 — Unified AI assistant entry and routing prototype
- Home screen switched to a single assistant prompt and tool shortcut layout.
- Local routing module matches queries to calculations, academy, knowledge, or teacher routes; not a live model.
- Cache v21 includes routing module.
- Live LLM/backend, tests, CI, Android acceptance remain pending.


## Stage 537 — Üniversite ve üretici kaynak adayları
- 8 kaynak adayı kod kataloğunda: Ege tekstil makine envanteri; Çukurova Textile Lab I/II ve QC dersleri; Rieter Manual of Spinning, Textile Technology Services, Preventive Services ve Customer Training.
- Teknik Bilgi Merkezi kaynak adaylarını yayıncı, açıklama/kapsam notu ve bağlantıyla gösteriyor.
- Yeni kaynak kataloğu service worker precache'e dahil edildi; cache v18.
- Render test assertions eklendi; test komutu çalıştırılmadı, CI/Android doğrulaması pending.
- Kaynaklar DRAFT aday; doğrulanmış model-parça/periyot listesi olarak sunulmuyor.

# TEXORA-AI

## Stage 536 — Akademi bakım ve laboratuvar eğitimi entegrasyonu
- Akademi kataloglarına iki DRAFT eğitim kursu eklendi: tekstil makinelerinde bakım/temizlik eğitimi ve tekstil laboratuvarı işleyiş/test prensipleri.
- `src/app/screens.js` bu katalogları ders kartları/lesson renderer'a bağlar; service worker yeni asset'i precache eder.
- Akademi sözleşme testine iki ders başlığı assertion'ı eklendi.
- İçerik eğitim/safety çerçevesinde; gerçek müdahale prosedürü, periyot talimatı, laboratuvar prosedürü veya operasyon kayıtları sunmaz.
- Testler bu turda çalıştırılmadı; CI, Android build/emulator ve cihaz kabulü BEKLEMEDE.
- Stage 536 kod entegrasyonu tamamlandı; test kabulü BEKLEMEDE.
- Rieter model bazlı doğrulanmış parça verisi henüz entegre değil.

# TEXORA-AI

## Stage 534 — Güncel Android sürüm kaynaklarının uzlaştırılması
- Doğrudan main dosyaları tekrar karşılaştırıldı: `src/app/configuration.js`, `android/app/build.gradle.kts` ve `.github/workflows/android.yml` birbiriyle eşleşen `0.3.78-dev` / versionCode `72` değerlerini kullanıyor.
- Eski üst özetin Stage 522 / `0.3.72-dev` / code66 bilgisi güncel sürüm değildir; geçmiş aşama kaydı olarak korunur.
- APK metadata doğrulama workflow'u package, SDK, app/core asset ve service worker içerik kontrolleri ile emulator instrumentation çalıştırmayı hedefliyor.
- Workflow/CI sonucu bu incelemede canlı olarak doğrulanamadı; derleme, emulator, APK ve fiziksel cihaz kabulü BEKLEMEDE.
- Stage 534 dokümantasyon uzlaştırmasıdır; uygulama kodu veya sürüm artırımı yapılmadı.

## Proje sürümü
## Proje sürümü
Stage 522 — Akademi ilerleme verisi nesne bütünlüğü
- İlerleme doğrulayıcısı prototip taşıyan nesneleri reddeder; normal JSON/plain nesne kabul edilir.
- Prototipli giriş için regresyon testi eklendi.
- Sürüm v0.3.72-dev, Android versionCode 66; CI/cihaz testleri doğrulanmadı.

Stage 521 — Akademi değerlendirme yapısının puanlama öncesi doğrulanması
- Puanlama girişinde değerlendirme şeması yeniden doğrulanır; bozuk soru/şık/doğru yanıt yapısı kabul edilmez.
- Yapısal bütünlük için regresyon testi eklendi.
- Sürüm v0.3.71-dev, Android versionCode 65.

Stage 520 — Akademi sınav yanıt sınırları
- Değerlendirme yanıtları düz nesne olmalı; soru anahtarı sayısı, seçenek sayısı ve seçenek kimliği uzunluğu sınırları uygulanır.
- Aşırı seçenek, uzun kimlik ve prototipli yanıt nesneleri için regresyon testleri eklendi.
- Sürüm v0.3.70-dev, Android versionCode 64.

Stage 519 — Kalite eğitim değerlendirmesi
- Tekstil kalite dersine bağlı iki soruluk değerlendirme eklendi.

Stage 518 — Akademi katalog yükleme sırası düzeltmesi
- Kurs tanımları tamamlanmadan katalog referansı yapılması riski giderildi.

Stage 517
- Akademi ilerleme yedek sırası ve katalog benzersizlik regressions.

Stage 516
- Yedek import güvenlik regresyonları ve Android sürüm assertions eşitlendi.

Stage 515
- Öğretmen atıf kimliği sayısı 128 ile sınırlandırıldı.
- Sürüm v0.3.65-dev, Android versionCode 59.

Stage 514 (geliştirme — son kaynak aşaması)
v0.3.66-dev

## Proje amacı
Tekstil eğitimi, teknik bilgi, hesaplama/simülasyon ve yapay zekâ teknik öğretmeni.

## Ana modüller
- Formula Engine
- Textile Academy
- Teknik Bilgi Merkezi
- Makine Teknik Referansları
- Yetkinlik ve Eğitim Sistemi
- Yapay Zekâ Teknik Öğretmeni

## Güvenlik ve kapsam
- Canlı fabrika operasyon yönetimi yoktur.
- Gerçek stok, sipariş, üretim, kalite veya bakım operasyon/kayıt sistemi yoktur.
- Makine kontrol komutları yoktur.
- Teknik bilgiler doğrulanmadan üretim talimatı olarak sunulmaz.

## Stage 280 doğrulama
- Backend TypeScript derlemesi GitHub Actions üzerinde başarılı.
- Backend temel test adımı başarılı.

## Stage 281
- Formula Engine sözleşme testleri eklendi.
- İlk CI testinde import yolu hatası tespit edildi; Stage 282 düzeltmesiyle kök dizindeki Formula Engine modülüne doğru göreli yol kullanılıyor.

## Stage 282
- Sözleşme test import yolu düzeltildi.
- TypeScript derlemesi önceki koşuda başarılıydı; testlerin düzeltme sonrası CI sonucu doğrulanacak.

## Stage 283
- Formula Engine testlerine ring teorik/net üretim tahmini ve sıfır elastan stok senaryosu eklendi.
- Hesap çıktılarının engineering_candidate uyarıları ile döndüğü doğrulanacak.

## Stage 284
- Formula Engine'e teorik iplik uzunluğu hesaplama adayı eklendi (kg + Tex -> km/m).
- Sözleşme testi ve katalog kontrolü güncellendi.
- Stage 284 hesaplama adayı ve sözleşme testleri önceki CI koşularında başarılı.

## Stage 285
- Kumaş gramajı (g/m²) hesaplama adayı eklendi: numune kütlesi (g) / alan (m²).
- Katalog ve sözleşme testlerine hesaplama ve sıfır alan doğrulaması eklendi.
- Stage 285 hesaplama adayı ve sözleşme testleri sonraki başarılı CI koşularında doğrulandı.

## Stage 286
- Kumaş eni birim dönüşümü hesaplama adayı eklendi (cm → m ve inç).
- Katalog, normal dönüşüm ve negatif ölçü doğrulama testleri güncellendi.
- Stage 284 ve 285 CI sonuçları başarıyla tamamlandı.
- Stage 286 CI doğrulaması bekleniyor.

## Stage 287
- Teorik kumaş uzunluğu hesaplama adayı eklendi (kütle + gramaj + en).
- Sözleşme testlerine hesaplama ve geçersiz en kontrolü eklendi.
- Backend CI run #597 başarılı; Android CI run #483 sürüyor.

## Stage 288
- Teorik kumaş alanı hesaplama adayı eklendi (kütle + gramaj -> m²).
- Formül kataloğu ve sözleşme testlerine normal hesaplama ile sıfır gramaj doğrulaması eklendi.
- Backend CI run #620 başarılı; Android CI run #508 sürüyor.

## Teslim hedefi
Kararlı, test edilebilir ve kurulabilir Android uygulaması. Ara ZIP/APK/dosya teslimi yapılmaz.


## Stage 289
- Teorik kumaş kütlesi hesaplama adayı eklendi (alan + gramaj -> kg).
- Formül kataloğu ve sözleşme testlerine normal hesaplama ve sıfır alan doğrulaması eklendi.
- Stage 288 CI çalışması başarıyla tamamlandı.
- Stage 287 CI koşusunda katalog beklentisi uyuşmazlığı görüldü; Stage 288 güncel kod/test seti CI'da başarıyla geçti.
- Stage 289 CI doğrulaması bekleniyor.


## Stage 290
- Formula Engine ortak NestJS servis katmanına bağlandı.
- Servis formül kataloğunu sunar, ortak çekirdeği çağırır ve geçersiz girdileri HTTP 400 Bad Request olarak dönüştürür.
- Çekirdek ESM modülü için TypeScript bildirim dosyası eklendi.
- Servis AppModule sağlayıcısı olarak kaydedildi.
- Stage 289 CI test ve derleme doğrulaması başarılı.
- Stage 290 CI doğrulaması bekleniyor.


## Stage 291
- Formula Engine için GET /formula ve POST /formula/evaluate API uçları eklendi.
- Controller, mevcut ortak FormulaEngineService üzerinden işlem yapar; fabrika operasyonu veya kayıt yönetimi sunmaz.
- Stage 290 servis, modül kaydı ve TypeScript sözleşmesi CI derleme/test adımları başarılı.
- Stage 291 CI doğrulaması bekleniyor.


## Stage 292
- Formula API istek doğrulaması güçlendirildi: formulaId zorunlu metin, input nesne olmalıdır.
- Hatalı istekler açık HTTP 400 Bad Request ile reddedilir.
- Backend TypeScript derlemesinde ortak JavaScript çekirdeğinin güvenli modül çözümlemesi için allowJs etkinleştirildi.
- Stage 292 CI doğrulaması bekleniyor.


## Stage 293
- CI'da FormulaController dekoratör derleme hatası tespit edildi.
- NestJS için experimentalDecorators ve emitDecoratorMetadata TypeScript ayarları etkinleştirildi.
- İlk controller denemesinde dekoratör derleme hatası görüldü; Stage 293 ayarlarıyla güncel CI derleme ve testleri başarılı.


## Stage 294
- Formula API için gerçek NestJS uygulamasını başlatan HTTP entegrasyon testi eklendi.
- Test; formül kataloğunu, geçerli hesaplamayı, hatalı formulaId/input alanlarını ve bilinmeyen formülü HTTP üzerinden doğrular.
- Entegrasyon testi CI derleme adımından sonra çalışır; Stage 294 test ve derleme adımları GitHub Actions run #53 ve #54 üzerinde başarılı.


## Stage 295
- Teknik Bilgi Merkezi için kaynak ve teknik iddia doğrulama çekirdeği eklendi.
- Kaynak kayıtları yayıncı, kaynak türü, sürüm/tarih ve güvenli HTTP(S) bağlantı alanlarıyla normalize edilir.
- Teknik iddialar konu türü, iddia türü, kaynak referansları, güven düzeyi, inceleme durumu ve geçerlilik tarihleriyle doğrulanır.
- İncelenmemiş kayıtlar varsayılan olarak UNVERIFIED; doğrulanmış kayıtlar inceleyen kişi ve tarih bilgisi olmadan kabul edilmez.
- Tüm kayıtların kullanım kapsamı EDUCATIONAL_REFERENCE olarak sabitlenir; operasyonel fabrika kaydı oluşturulmaz.
- Stage 295 CI doğrulaması bekleniyor.


## Stage 296
- Teknik Bilgi Merkezi doğrulama çekirdeği NestJS servis katmanına bağlandı.
- POST /knowledge/sources/validate ve POST /knowledge/claims/validate uçları eklendi.
- Uçlar yalnızca gelen eğitim/referans kayıtlarını doğrular ve normalize eder; kalıcı kayıt veya fabrika operasyonu oluşturmaz.
- HTTP entegrasyon testlerine kaynak, teknik iddia ve hatalı iddia senaryoları eklendi.
- Stage 295 çekirdek testleri CI'da başarılı; Stage 296 TypeScript derleme ve API entegrasyon testleri Stage 64 çalışmasında başarılı.


## Stage 297
- Teknik kaynaklar, teknik iddialar ve iddia-kaynak ilişkisi için PostgreSQL şema geçişi eklendi.
- Şema; kaynak izlenebilirliği, inceleme durumu, güven düzeyi, geçerlilik tarihleri ve EDUCATIONAL_REFERENCE kapsamını kısıtlarla korur.
- İncelenmiş iddialarda inceleyen kişi/tarih zorunludur; kaynak silme davranışı iddia izlenebilirliğini koruyacak şekilde RESTRICT olarak tanımlanır.
- Bu migration yalnızca eğitim/teknik referans kayıtlarını kapsar; stok, sipariş, üretim, kalite veya bakım operasyon tabloları içermez.
- Migration sözleşme testi eklendi ve GitHub Actions run #66 derleme/test adımları başarılı.
- SQL motorunda gerçek PostgreSQL migration çalıştırması henüz yapılmadı.


## Stage 298
- Kaynaklarla ilişkilendirilmiş teknik iddialardan değişmez eğitim amaçlı bilgi anlık görüntüsü oluşturma eklendi.
- Anlık görüntüde tekrar eden kimlikler ve bulunmayan kaynak referansları reddedilir.
- Bilgi araması varsayılan olarak yalnızca REVIEWED iddiaları gösterir; UNVERIFIED kayıtlar ancak açık filtreyle dahil edilir, REJECTED kayıtlar hiçbir zaman gösterilmez.
- Konu, iddia türü, konu kimliği ve metin araması filtreleri eklendi.
- Stage 298 çekirdek, kaynak izlenebilirliği ve arama testleri GitHub Actions run #71–#73 üzerinde başarılı.


## Stage 299
- Textile Academy için kurs, modül, ders, öğrenme hedefi ve içerik bloğu doğrulama çekirdeği eklendi.
- Ders ön koşulları için varlık kontrolü ve döngü tespiti eklendi.
- Eğitim seviyeleri, konu kategorileri, içerik türleri ve tahmini süre sınırları doğrulanır.
- Eğitim içeriği EDUCATIONAL_CONTENT kapsamındadır; uygulama/operasyon komutu veya canlı fabrika iş akışı değildir.
- Stage 299 CI doğrulaması bekleniyor.


## Stage 300
- Textile Academy değerlendirme/sınav modeli eklendi: tek seçim, çoklu seçim ve doğru/yanlış soru türleri.
- Doğru yanıt anahtarı, seçenek bütünlüğü, açıklama ve geçme puanı doğrulanır.
- Yanıt değerlendirmesi puan ve öğrenme geri bildirimi üretir; öğrenci hesabı veya kalıcı performans kaydı tutmaz.
- Geri bildirim kapsamı EPHEMERAL_EDUCATIONAL_FEEDBACK olarak sabitlenir.
- İlk değerlendirme testi çalışmasında tek karakterli seçenek kimlikleri sözleşmeye uymadığı için test hatası görüldü; test verisi düzeltilerek run #87 derleme ve testleri başarıyla tamamlandı.


## Stage 301
- Eğitim amaçlı yetkinlik çerçevesi ve beş seviyeli açıklayıcı rubrik modeli eklendi.
- Yetkinlikler tekstil alanlarına göre sınıflandırılır; ilişkili eğitim kursları öneri olarak bağlanabilir.
- Geçici mevcut seviye girdilerinden hedef seviyeye göre öğrenme açığı ve kurs önerisi üretilir.
- Kişi/çalışan performans kaydı veya fabrika operasyon değerlendirmesi tutulmaz.
- Yetkinlik çerçevesi, öğrenme yolu ve Stage 300 düzeltmeleri GitHub Actions run #87 üzerinde derleme/testlerden başarıyla geçti.


## Stage 302
- Yapay zekâ teknik öğretmeni için kanıta dayalı bağlam hazırlama çekirdeği eklendi.
- Öğretmen bağlamı yalnızca REVIEWED ve geçerlilik tarihi uygun teknik iddiaları kullanır.
- Kaynak ve iddia atıfları doğrulanır; kanıt yoksa INSUFFICIENT_VERIFIED_EVIDENCE döner.
- Yanıt kuralları bilgi uydurmayı, operasyonel fabrika yönetimini ve makine kontrol talimatlarını açıkça dışlar.
- Bu aşama model yanıtı üretmez; doğrulanabilir kanıt bağlamını ve atıf kontrolünü sağlar.
- Stage 302 çekirdek, atıf ve TypeScript sözleşme testleri GitHub Actions run #89–#92 üzerinde başarılı.


## Stage 303
- Mobil öncelikli uygulama kabuğu eklendi: ana sayfa, hesaplamalar, Textile Academy, Teknik Bilgi Merkezi ve AI Teknik Öğretmen ekranları.
- Formula Engine'in beş temel hesabı için dinamik form arayüzü eklendi.
- Responsive tasarım, alt gezinme, PWA manifesti ve uygulama kabuğu service worker taslağı eklendi.
- Henüz yerel kaynak kataloğu veya canlı AI bağlantısı yok; ekranlar bu durumu açıkça bildirir.
- App shell sözleşme testleri ilk koşuda Akademi ekran başlığında beklenen metin uyuşmazlığı nedeniyle başarısız oldu; düzeltme sonrası GitHub Actions run #103 başarılı.


## Stage 304
- Native Android uygulama kabuğu eklendi (Kotlin Activity + WebViewAssetLoader).
- Web arayüzü ve ortak teknik çekirdek Android assets içine Gradle göreviyle kopyalanır.
- Yerel uygulama dosyaları HTTPS benzeri güvenli appassets origin'i üzerinden açılır; file/content erişimi ve cleartext trafik kapalıdır.
- Android versionCode 19 olarak ilerletildi.
- İlk Android derlemesi android.useAndroidX ayarı henüz eklenmediği için başarısız oldu; ayar eklendikten sonra Android SDK + Gradle 8.9 ile run #4 assembleDebug başarılı oldu. Sistem çubuğu güvenli alanı ve tam formül arayüzü dahil güncel kabuk, Android run #12, #14 ve #15 üzerinde de başarılı derlendi.


## Stage 305
- Mobil hesaplama ekranına Formula Engine'deki 10 aday formülün tamamı eklendi.
- Teorik üretim ve elastan oranı ekranlarında varsayımsal girişler açıkça belirtilir; gerçek stok veya operasyon takibi yapılmaz.
- Randıman ve diğer sayısal sınırlar form girişlerinde de uygulanır.
- Responsive ekran, CSP ve Android kenar boşluğu testleri genişletildi.
- Tam formül kataloğu, giriş sınırları ve mobil ekran sözleşme testleri GitHub Actions run #126–#127 üzerinde başarılı; Android debug derlemesi run #15 üzerinde başarılı.


## Stage 306
- Formula Engine sayısal doğrulaması sıkılaştırıldı: metin ve boolean değerler otomatik sayıya çevrilmez.
- Ring senaryosunda iğ sayısı tam sayı olmalıdır; yüzde 0 randıman geçerli senaryodur ve net tahmin 0 döner.
- Mobil hesaplama formu bu sınırlarla eşitlendi.
- Çekirdek doğrulama ve testler GitHub Actions run #132–#133 üzerinde başarılı; güncel Android kabuğu derlemesi ayrıca takip ediliyor.


## Stage 307
- Formula API HTTP entegrasyon testlerine sıkı sayısal doğrulama senaryoları eklendi.
- Boolean girdilerin sayı gibi kabul edilmediği, küsuratlı iğ sayısının reddedildiği ve yüzde 0 randımanın geçerli teorik senaryo olduğu API üzerinden doğrulanır.
- Stage 307 CI doğrulaması bekleniyor.


## Stage 308
- Offline cache kapsamı uygulama kabuğundan ortak çekirdek modüllerine genişletildi.
- Service worker artık app ekranlarını, Formula Engine'i, teknik bilgi/öğretmen, Academy ve yetkinlik modüllerini aynı kök kapsamda önbelleğe alır.
- Android Gradle assets görevi service worker dosyasını da yerel appassets köküne kopyalar.
- Offline cache ve Android paketleme sözleşme testleri eklendi.
- Offline app/core cache, service worker kapsamı ve Android asset kopyalama sözleşmeleri GitHub Actions run #143–#145 üzerinde başarılı; Android debug derlemesi run #15 ile doğrulandı.


## Stage 309
- Textile Academy ekranına doğrulama altyapısıyla kontrol edilmiş örnek taslak kurs eklendi.
- Kurs; iki modülde üç ders, öğrenme hedefleri, tahmini süreler, ön koşul ve formül referans bloklarını gösterir.
- Kurs DRAFT durumundadır; kaynak incelemesi tamamlanmadan doğrulanmış teknik eğitim olarak yayımlanmaz.
- Academy katalog dosyası offline cache listesine eklendi.
- Taslak kurs, ders ön koşulları ve Academy ekranı GitHub Actions run #146–#147 üzerinde başarılı.


## Stage 310
- Textile Academy taslak kursuna iki soruluk etkileşimli bilgi kontrolü eklendi.
- Sınav yanıtları yalnızca ekranda, geçici olarak değerlendirilir; kalıcı öğrenci/çalışan performans kaydı tutulmaz.
- Doğru yanıt açıklamaları ve puan sonucu ekranda gösterilir.
- İlk UI testinde quiz ve yetkinlik şablonları oluşturulmuş ancak ana ekrana eklenmemişti; ekleme düzeltmesi sonrası GitHub Actions run #166 başarılı.


## Stage 311
- Academy ekranına taslak yetkinlik matrisi ve geçici öz değerlendirme alanları eklendi.
- Üç eğitim yetkinliği için beş seviyeli rubrik açıklamaları gösterilir.
- Seçilen seviyelerden hedefe göre öğrenme önerisi oluşturulur; kullanıcı/çalışan performans verisi kaydedilmez.
- Yetkinlik katalog dosyası offline cache'e eklendi.
- Yetkinlik matrisi ve geçici öğrenme önerisi arayüzü, Academy quiz'iyle birlikte GitHub Actions run #166 üzerinde derleme/testlerden geçti.


## Stage 312
- Teknik Bilgi Merkezi ekranına cihaz içi kaynak ve teknik iddia taslak alanları eklendi.
- Kaynak kimliği, başlık, yayıncı, kaynak türü ve isteğe bağlı HTTP(S) bağlantısı doğrulanır.
- Teknik iddialar en az bir kayıtlı kaynağa bağlanır ve varsayılan olarak UNVERIFIED kalır.
- Yerel arama varsayılan olarak yalnızca REVIEWED kayıtları gösterir; taslaklar ayrıca istenirse görünür.
- Veriler yalnızca cihazın yerel depolamasında tutulur; sunucu senkronizasyonu veya fabrika operasyon kaydı yoktur.
- Yerel kaynak/iddia deposu, kaynak bağlantısı doğrulaması ve taslak arama testleri GitHub Actions run #175–#176 üzerinde başarılı.


## Stage 313
- AI Teknik Öğretmen ekranına yerel teknik bilgi deposunda kanıt arama formu eklendi.
- Öğretmen bağlamı yalnızca REVIEWED ve geçerlilik tarihi uygun iddiaları kullanır; UNVERIFIED taslaklardan yanıt oluşturmaz.
- Kanıt bulunmadığında açıkça yanıt üretmediğini bildirir.
- Bu aşama canlı dil modeli bağlantısı değildir; kanıt getirme ve atıf güvenliği önizlemesidir.
- Öğretmen kanıt arama ekranı, atıf bağlama ve yerel taslakların kanıt olarak kullanılmaması testleri GitHub Actions run #180–#182 üzerinde başarılı; Android debug derlemesi run #69 üzerinde başarılı.


## Stage 314
- Tekstil makine aileleri ve bileşen özetleri için eğitim amaçlı makine referans modeli eklendi.
- Makine ailesi, bileşen açıklaması ve her iddia için kaynak bağlantısı zorunludur.
- İnceleme durumu varsayılan olarak UNVERIFIED; REVIEWED kayıtlar inceleyen kişi ve tarih gerektirir.
- Kontrol komutları, çalışma talimatları, operasyonel parametreler, setpoint ve canlı telemetri alanları şemada reddedilir.
- Makine referans çekirdeği offline cache'e eklendi.
- Makine referans kaynak izlenebilirliği, kontrol alanı reddi ve inceleme durumu testleri GitHub Actions run #185–#186 üzerinde başarılı.


## Stage 315
- Makine teknik referans doğrulaması NestJS Teknik Bilgi servisine bağlandı.
- POST /knowledge/machines/validate uç noktası eklendi.
- HTTP entegrasyon testleri geçerli makine aile/bileşen özetini ve kontrol komutu alanlarının reddedilmesini kapsar.
- Bu uç yalnızca eğitim amaçlı referansı doğrular; makine kontrolü veya çalışma talimatı yürütmez.
- İlk backend derlemesinde TypeScript bildirimi giriş türü uyuşmazlığı verdi; doğrulama fonksiyonu unknown sınırına çekildi. Düzeltme ve makine referans HTTP entegrasyon testleri run #194–#195 üzerinde başarılı; Android derlemesi ayrıca takip ediliyor.


## Stage 316
- Cihaz içi Teknik Bilgi deposu artık makine ailesi ve bileşen referansı taslaklarını da saklar.
- Makine referansı en az bir kaynakla, bileşen özeti de kaynak kimlikleriyle ilişkilendirilir.
- Teknik Bilgi ekranına makine referansı ekleme, listeleme ve taslak arama arayüzü eklendi.
- Tüm makine kayıtları UNVERIFIED kalır; kontrol komutları ve operasyonel alanlar reddedilir.
- Yerel makine referans taslak depolama ve ekran sözleşme testleri run #203–#205 üzerinde başarılı; Android debug derlemesi run #94 ile takip ediliyor.


## Stage 317
- Teknik kaynak, iddia ve makine referansı taslakları için JSON yedek dışa/içe aktarma eklendi.
- İçe aktarma birleştirme veya mevcut yerel taslakların yerine koyma modunu destekler.
- İçe alınan iddialar ve makine referansları güvenlik için UNVERIFIED durumuna düşürülür; dışa aktarılan dosya kod çalıştırmaz.
- Dosya boyutu 2 MB ile sınırlandırılır; biçim, kaynak bağlantıları ve kimlik çakışmaları doğrulanır.
- Yerel JSON yedekleme, geri yükleme, çakışma kontrolü ve REVIEWED statüsünü düşürme testleri GitHub Actions run #217 üzerinde başarılı; güncel Android debug derlemesi run #105 üzerinde başarılı.


## Stage 318
- Android CI, APK üretiminin yanında paket içeriğini de doğrular.
- APK kimliği ve versionCode, uygulama giriş HTML'i, Formula Engine modülü ve offline service worker APK içinde aranır.
- APK doğrulaması yalnızca CI içinde yapılır; kullanıcıya ara APK veya indirilebilir paket sunulmaz.
- Android debug APK'nin package adı, versionCode ve app/core/service-worker asset'leri run #108 üzerinde doğrulandı. Dosya yolu regex sözleşme testi düzeltildi; GitHub Actions run #224 başarılı.


## Stage 319
- Android WebView güvenliği sıkılaştırıldı: yalnızca HTTPS appassets origin'i içinde gezinme izni.
- Harici URL, cleartext trafik, file/content erişimi, file-origin universal access ve JavaScript ile yeni pencere açma kapalıdır.
- Safe Browsing, mixed-content engeli ve kullanıcı etkileşimi gerektiren medya ayarları eklendi.
- Android güvenlik sözleşme testleri genişletildi.
- WebView güvenlik sözleşme testleri GitHub Actions run #229 üzerinde başarılı; güncel Android debug derlemesi run #118 üzerinde başarılı.


## Stage 320
- Yerel teknik bilgi taslaklarını kullanıcı onayıyla temizleme işlevi eklendi.
- Teknik Bilgi Merkezi, yerel taslakların dışa/içe aktarım ve silme kontrollerini içerir.
- docs/VERI_GIZLILIGI.md ile mevcut veri saklama, yedekleme, silme ve ağ erişimi sınırları belgelendi.
- Yerel veriler yalnızca cihazda tutulur; hassas/kurumsal gizli içerik eklenmemesi uyarısı gösterilir.
- Yerel taslak silme, onay akışı ve gizlilik sözleşme testleri GitHub Actions run #238–#242 üzerinde başarılı; Android debug derlemesi run #130–#133 ile takip ediliyor.


## Stage 321
- Mobil uygulama kabuğuna görünür klavye odağı, yüksek kontrast tercihi ve 44 px gezinme dokunma alanı eklendi.
- Türkçe belge dili, responsive görünüm ve azaltılmış hareket desteği için sözleşme testleri genişletildi.
- Klavye odağı, yüksek kontrast, Türkçe belge dili ve dokunma alanı sözleşme testleri GitHub Actions run #243–#245 üzerinde başarılı; Android derlemesi run #133 ile sürüyor.


## Stage 322
- Android Activity yaşam döngüsü güçlendirildi.
- WebView gezinme durumu Activity yeniden oluşturulurken geri yüklenir; pause/resume olayları WebView'e iletilir.
- Yaşam döngüsü davranışı Android sözleşme testlerine eklendi.
- Stage 322 CI doğrulaması bekleniyor.


## Stage 323
- Android WebView için JavaScript onay pencereleri native AlertDialog üzerinden desteklendi.
- JSON yedeği dışa aktarmada Storage Access Framework dosya konum seçicisi kullanılır; geniş depolama izni gerekmez.
- JSON içe aktarma için WebChromeClient dosya seçici bağlantısı eklendi.
- Native JavaScript köprüsü yalnızca yerel appassets içeriği için kullanılır; dış origin navigasyonu engellenir.
- Android bridge ve app export bağlantısı sözleşme testlerine eklendi.
- Android native dosya seçici ve onay köprüsü sözleşme testleri run #250–#258 üzerinde başarılı; native bridge ve SAF content URI içe aktarma ayarı dahil Android debug APK derlemesi ve APK içeriği doğrulaması run #146 üzerinde başarılı.


## Stage 324
- Uygulama geliştirme sürümü merkezi APP_CONFIG üzerinden gösterilir.
- Android versionName ve uygulama başlığı aynı 0.3.24-dev sürümüne bağlandı; versionCode 19 olarak korundu.
- Web ve Android sürüm eşleşmesi sözleşme testlerine eklendi.
- Merkezi app sürüm gösterimi ve Android versionName eşleşme testleri GitHub Actions run #265–#271 üzerinde başarılı; Android debug APK ve paket içeriği doğrulaması run #159 üzerinde başarılı.


## Stage 325
- Android kabul test planı hazırlandı.
- CI tarafından otomatik doğrulanan derleme/paket/test adımları ile gerçek cihazda henüz yapılmamış manuel kontroller açıkça ayrıldı.
- Yayın öncesi gerçek cihaz testleri, kaynak/ders teknik incelemesi, AI sağlayıcısı ve veri deposu güvenlik incelemesi, imzalama ve versionCode artışı kapatma koşulu olarak tanımlandı.
- Android kabul test planı ve kapsam kontrolü GitHub Actions run #274 üzerinde başarılı; Android debug APK derlemesi ve APK içeriği doğrulaması run #163 üzerinde başarılı.


## Stage 326
- Formula Engine ekranı artık mevcut tüm hesaplama şemalarını dışarı açan katalog fonksiyonuna sahip.
- Hesaplama seçicisi açıklama metnine bağlandı; sonuç alanı erişilebilir durum bildirimi olarak işaretlendi.
- Her hesaplama şeması için benzersiz alan adları, etiketler ve sayısal alt/üst sınırları test ediliyor.
- Android dosya köprüsünün dışa aktarma çağrısı yalnızca güvenilir yerel appassets uygulama yolu etkin olduğunda kabul edilir.
- Android wrapper güvenlik sözleşme testleri trusted origin kontrolünü kapsayacak şekilde genişletildi.
- Formula şeması ve erişilebilirlik testleri run #167 başarılı. Offline cache testi ilk denemede yol ayrıştırma hatası verdi; düzeltme sonrası run #176 başarılı. Trusted origin kontrolü run #169, Android debug APK derlemesi ve paket içeriği run #186 üzerinde başarılı.


## Stage 327
- Textile Academy'ye tekstil değer zincirini ele alan ikinci taslak kurs eklendi.
- Elyaf/iplik, dokuma/örme kumaş oluşumu ve terbiye/test değerlendirmesi dört ön koşullu ders olarak yapılandırıldı.
- Ürün türüne göre süreç akışının değişebileceği açıkça belirtilir; kurs DRAFT durumundadır.
- Makine ayarı, proses setpoint, kimyasal reçete ve operasyon talimatı içermez.
- Kurs yapısı, ön koşul zinciri ve taslak durumunu doğrulayan sözleşme testi eklendi; CI doğrulaması bekleniyor.


## Stage 328
- Textile Academy değerlendirme arayüzü tek kursa sabit olmaktan çıkarıldı; her sınav kendi ders kimliği ve değerlendirme kimliğiyle eşleşir.
- Tek seçimli sorular radio, çoklu seçimli sorular checkbox bileşeniyle gösterilir.
- Çoklu seçim sorusunda boş yanıt UI katmanında engellenir; sonuçlar yalnızca geçici oturum geri bildirimi olarak kalır.
- Tekstil değer zinciri kursu için üç soruluk ders bağlantılı değerlendirme eklendi.
- Birden fazla değerlendirme formu, kimlik eşleşmesi ve çoklu seçim davranışı için sözleşme testleri eklendi; CI doğrulaması bekleniyor.


## Stage 329
- Tekstil değer zinciri taslak kursu, yetkinlik çerçevesine TEXTILE-FLOW yetkinliği üzerinden bağlandı.
- Beş seviyeli rubrik; elyaf/iplik/kumaş kavramları, süreç çeşitliliği, dokuma/örme farkı ve kaynakla değerlendirme becerilerini kapsar.
- Yetkinlik-kurs ilişkilerinin mevcut katalogdaki kurs kimliklerine referans verdiğini doğrulayan bütünlük testi eklendi.
- Yetkinlik seviyeleri geçici öz değerlendirme girdisidir; kişisel veya çalışan performans kaydı oluşturulmaz.
- Kurs-yetkinlik bağlantı bütünlüğü CI run #300 ve Android debug/release paket derlemesi run #189 üzerinde başarılı.


## Stage 330
- Tekstil değer zinciri değerlendirmesine çoklu seçimli soru eklendi.
- Akademi arayüzü hem tek seçim hem çoklu seçim alanlarını gerçek katalog sorularıyla kullanır.
- Çoklu seçim yanıtları doğru seçenek kümesiyle karşılaştırılır; puan ve açıklama yalnızca oturumluk geri bildirimdir.
- UI şablonu, çoklu seçim puanlaması ve geçme durumu için sözleşme testi eklendi; CI doğrulaması bekleniyor.


## Stage 331
- Yetkinlik öğrenme yolu, eşleşen kurs kimliklerini artık Textile Academy'deki okunabilir kurs başlıklarına dönüştürerek gösterir.
- Eşleşmemiş yetkinliklerde kurs bulunmadığı açıkça belirtilir; kimlik yerine tahmini kurs adı gösterilmez.
- Yetkinlik-kurs öneri sunumu için UI sözleşme testi eklendi; CI doğrulaması bekleniyor.


## Stage 332
- Android CI artık debug APK yanında imzasız release varyantını da derler.
- Her iki APK'de paket adı, versionCode, uygulama HTML'i, Formula Engine ve service worker varlığı doğrulanır.
- İmzasız release APK yalnızca derleme doğrulamasıdır; dağıtılabilir nihai paket değildir.
- İmzalama anahtarı, versionCode son artışı ve gerçek cihaz kabul testleri yayın öncesi kapatma koşulu olarak korunur.
- Debug ve imzasız release APK derleme/içerik kontrolleri Node sözleşme run #312 ve CI run #200 üzerinde başarılı.


## Stage 333
- Android CI APK denetimi sürüm adı, versionCode, minimum SDK ve hedef SDK metadata alanlarını da doğrular.
- Debug ve imzasız release APK'lerin aynı uygulama kimliği ve platform hedefleriyle üretildiği denetlenir.
- Bu metadata kontrolleri cihaz kabulü veya release imzası yerine geçmez.
- APK sürüm adı, versionCode, minSdk ve targetSdk denetimleri CI run #315 ve CI run #203 üzerinde başarılı.


## Stage 334
- Klavye kullanıcıları için sayfanın başına görünür olduğunda açılan "İçeriğe geç" bağlantısı eklendi.
- Bağlantı ana içerik alanına odaklanır; klavye erişilebilirliği ve responsive görünüm sözleşme testleri genişletildi.
- Klavye atlama bağlantısı ve erişilebilirlik sözleşmeleri CI run #319 üzerinde başarılı; CI run #207 sonucu bekleniyor.


## Stage 335
- AI Teknik Öğretmen kanıt sonuçlarında iddia kimliği, konu türü/kimliği, iddia türü ve güven seviyesi görünür.
- Kaynak başlığı, yayıncı ve kaynak kimliği birlikte gösterilir; teknik bilginin izlenebilirliği artırılır.
- Kaynaklı kanıt görünümü için UI sözleşme testi eklendi.
- Bu ekran hâlâ yerel kanıt aramasıdır; canlı üretken AI sağlayıcısı bağlı değildir.
- Kanıt kimliği, güven seviyesi ve yayıncı gösterimi CI run #321 üzerinde başarılı; CI run #210 sonucu bekleniyor.


## Stage 336
- PWA manifestine ölçeklenebilir TEXORA-AI SVG uygulama simgesi eklendi.
- Simge offline service worker cache listesine dahil edildi ve Android asset kopyalama hattında otomatik paketlenir.
- Manifest-simge eşleşmesi, SVG varlığı ve offline cache bağlantısı test edildi; CI doğrulaması bekleniyor.


## Stage 337
- Android CI debug ve imzasız release APK kontrollerine SVG uygulama simgesi varlığı da eklendi.
- Web app icon'un Android assets içine kopyalandığı iki APK varyantında doğrulanır.
- Android paket sözleşme testi simge asset kontrolünü kapsar; CI doğrulaması bekleniyor.


## Stage 338
- Teknik Bilgi Merkezi'ne 13 temel tekstil teriminden oluşan çevrimdışı sözlük eklendi.
- Elyaf, filament, iplik, dokuma/örme, dokusuz yüzey, gramaj, Tex, Nm, Ne, terbiye ve renk haslığı terimleri taslak olarak sunulur.
- Terimler kaynak incelemesi tamamlanana kadar DRAFT kalır; varsayılan AI öğretmen kanıt havuzuna dahil edilmez.
- Sözlük çekirdeği benzersiz kimlik/terim, kategori, inceleme ve kaynak zorunluluklarını doğrular; arama varsayılan olarak taslakları gizler.
- Sözlük UI, Türkçe arama, çevrimdışı cache ve Android asset doğrulama testleri eklendi; CI doğrulaması bekleniyor.


## Stage 339
- Android gerçek cihaz kabul planına teknik terimler sözlüğü doğrulaması eklendi.
- Manuel kontrolde sözlük araması, DRAFT etiketleri ve AI öğretmen kanıt havuzundan dışlanma davranışı doğrulanacak.
- Bu kontrol CI sözleşme testlerinden ayrı gerçek cihaz kabul maddesi olarak izlenir.


## Stage 340
- Teknik terimler sözlüğüne kategori filtresi eklendi: malzeme/elyaf, iplik, kumaş, süreç, hesaplama ve test kavramları.
- Sonuç satırlarında kategori adları Türkçe gösterilir; arama metni ve kategori filtresi birlikte çalışır.
- Sözlük kategori filtresi UI sözleşme testi ve CI run #348 başarılı.


## Stage 341
- AI Teknik Öğretmen sözleşme testlerine sözlük/kanıt sınırı entegrasyon kontrolü eklendi.
- 13 terimlik DRAFT sözlükte bulunan "İplik" terimi, kaynaklı REVIEWED teknik iddia bulunmayan boş bilgi anlık görüntüsünde öğretmen kanıtına dönüşmez.
- Sözlük ve öğretmen kanıt havuzlarının ayrı veri modelleriyle çalıştığı regresyon testi CI run #350 üzerinde başarılı.


## Stage 342
- Sözlük doğrulaması terim-adı ve diğer ad çakışmalarını katalog genelinde engeller.
- Her terim için en fazla 20 diğer ad ve 20 kaynak kimliği kabul edilir; kaynak kimliklerinde tekrar engellenir.
- Alias çakışması, kaynak tekrarı ve sınır aşımı regresyon testleri CI run #354 üzerinde başarılı.


## Stage 343
- Tekstil terimleri sözlüğü 13'ten 25 terime genişletildi.
- Dokuma/örme yapıları (çözgü, atkı, ilmek), iplik özellikleri (büküm, numara), dokuma sıklıkları, boyama/ağartma ve çekmezlik/boncuklanma/çekme mukavemeti kavramları eklendi.
- Yeni terimlerin tamamı kaynak incelemesi yapılana kadar DRAFT durumundadır ve AI öğretmen kanıt havuzuna dahil değildir.
- Terim kapsamı ve katalog bütünlüğü testleri CI run #356 üzerinde başarılı. Önceki run #355, katalog genişletme commit'iyle birlikte eski 13-terim beklentisini kullandığından başarısız oldu; güncel test commit'i run #356 ile doğrulandı.


## Stage 344
- Android gerçek cihaz kabul planı, 25 terimli sözlük ve kategori filtresi davranışını kapsayacak şekilde güncellendi.
- Türkçe terim/İngilizce diğer ad araması ve kategori değişiminde sonuç yenilenmesi manuel cihaz kontrol listesine eklendi.
- Bu maddeler henüz gerçek cihazda çalıştırılmış kabul edilmez; son cihaz kabul aşamasında doğrulanacaktır.
- Kabul planı CI run #247 ve CI run #359 üzerinde başarılı.


## Stage 345
- Sözlük arama ve kategori filtresi sonucunda eşleşen terim sayısı erişilebilir canlı durum metniyle duyurulur.
- Arama hatasında sonuç sayacı da anlaşılır hata durumuna geçer.
- Erişilebilir sonuç sayacı UI sözleşme testi CI run #252 ve CI run #364 üzerinde başarılı.


## Stage 346
- Sözlük arama ve kategori filtreleme sonuçları Türkçe yerel ayarına göre alfabetik sıralanır.
- Sonuç sayacı alfabetik sıralama durumunu da açıkça bildirir.
- Türkçe alfabetik sıralama UI sözleşmesi CI run #367 üzerinde başarılı.


## Stage 347
- Türkçe alfabetik sıralama, arayüzden ayrılarak yeniden kullanılabilir çekirdek fonksiyona taşındı.
- Sıralama fonksiyonu girdiyi değiştirmez; Türkçe karakterlerin sırası için tr yerel ayarı kullanılır.
- Çekirdek sıralama birim testi CI run #262, ekran entegrasyon sözleşmesi CI run #261 ve Android debug/release paketi run #375 üzerinde başarılı. Önceki Android run #371–#374, test beklentisinin helper taşıma değişikliğine yetişmediği ara commit'lerde başarısız oldu; düzeltilmiş test ile son paket doğrulaması başarılı.


## Stage 348
- Sözlükte REVIEWED durumuna geçişte kullanılan inceleme tarihi takvim doğrulamasından geçirilir.
- 30 Şubat, 13. ay, yanlış ayraç ve serbest metin tarihleri güvenli biçimde reddedilir; doğrulama hatası kontrolsüz tarih dönüşümüne yol açmaz.
- İnceleme tarihi sınır durumları için regresyon testleri eklendi. İlk CI denemesi regex kaçışındaki çift ters eğik çizgiyi yakaladı; düzeltme sonrası CI run #273 ve CI run #385 başarılı.


## Stage 349
- Sözlük sonuçları DRAFT terimlerde kaynak incelemesinin beklediğini ve terimin doğrulanmış teknik kanıt olmadığını açıkça belirtir.
- REVIEWED terimlerde inceleyen, inceleme tarihi ve kaynak kimlikleri birlikte gösterilir.
- Kaynak izlenebilirliği görünümü UI sözleşme testi CI run #269 ve CI run #384 üzerinde başarılı.


## Stage 350
- Sözlük terimleri arasında ilişkili kavram bağlantıları tanımlandı; çözgü/atkı-dokuma, ilmek-örme, iplik-numaralandırma ve terbiye/boyama gibi öğrenme yolları kuruldu.
- Çekirdek, ilgili terim kimliklerinin katalogda var olmasını, tekrar etmemesini ve terimin kendisine bağlanmamasını doğrular.
- Teknik Bilgi Merkezi ilişkili terim adlarını gösterir; bağlantılar salt eğitim amaçlıdır ve DRAFT durumunu değiştirmez.
- Katalog grafiği bütünlük testi CI run #280, Android UI/paket doğrulaması run #393 üzerinde başarılı. İlk iki ara commit'te bağlantı hedefi henüz kataloğa eklenmediği için eski CI denemeleri başarısız oldu; tam katalogla güncel run'lar başarılı.


## Stage 351
- İlgili terimler artık salt metin değil, klavye ile erişilebilir etkileşimli bağlantı düğmeleridir.
- Bir kavram bağlantısı seçildiğinde sözlük araması ilgili terime ve doğru kategoriye yönlenir.
- Bağlantı düğmeleri görünür klavye odağı ve mobilde satır kırılmasına uygun biçimde stillendi.
- İlgili terim gezinmesi için ekran sözleşme testi eklendi; CI doğrulaması bekleniyor.


## Stage 352
- Sözlük araması İngilizce eş anlamlı/karşılık adlarla da doğrulanır; örneğin WEFT araması Atkı terimini bulur.
- Türkçe büyük/küçük harf dönüşümü tr-TR yerel ayarıyla test edilir; "ÖRME" araması "Örme kumaş" sonucunu verir.
- İngilizce alias ve Türkçe büyük/küçük harf arama regresyon testleri eklendi; CI doğrulaması bekleniyor.


## Stage 353
- Sözlük sonuç sayacı taslak ve incelenmiş terim sayılarını ayrı gösterir.
- İleride bazı terimler teknik incelemeden geçse bile genel sonuç özeti yanlış biçimde tüm kataloğu taslak olarak nitelemez.
- Durum sayaçları için UI sözleşme testi eklendi; CI doğrulaması bekleniyor.


## Stage 354
- AI Teknik Öğretmen için sağlayıcıdan bağımsız, kaynak temelli istek sözleşmesi eklendi.
- İstek yalnızca REVIEWED ve geçerlilik tarihi uygun iddiaları, ilişkili kaynak metaverisini ve izin verilen atıf kimliklerini taşır.
- Kanıt yoksa mod NO_GENERATION olur; sağlayıcıya üretim isteği hazırlanmaz ve kullanıcıya tahmin yürütülmeyeceği bildirilir.
- Bu aşama canlı LLM bağlantısı değildir; sağlayıcı, kimlik doğrulama ve gizlilik incelemesi ayrı kapatma koşullarıdır.
- Kanıt kapsamı, atıf politikası ve kanıtsız üretimi durdurma testleri CI run #295 ve #296; Android debug/release doğrulaması run #420 üzerinde başarılı.


## Stage 355
- İngilizce alias arama testinde genel "WEFT" ifadesinin tanımlarda birden fazla kez geçmesi nedeniyle beklenen sonuç kümesi tek terime indirgenmedi.
- Test, yalnızca "Çekmezlik" teriminin alias'ı olan "DIMENSIONAL STABILITY" ifadesine daraltıldı; Türkçe büyük/küçük harf testi korunur.
- Bu düzeltme arama işlevini değiştirmez; yalnızca testin tekil alias beklentisini gerçek katalog verisiyle hizalar. CI run #297 ve #298 başarılı.


## Stage 356
- AI Teknik Öğretmen için üretilen yanıtların kabul sözleşmesi eklendi.
- Yanıt metni boş olamaz ve 8.000 karakteri aşamaz; en az bir atıf zorunludur.
- Atıf kimlikleri yalnızca aynı sorgu bağlamındaki incelenmiş iddia ve kaynaklardan seçilebilir; kanıtsız bağlamda yanıt kabul edilmez.
- Atıf, uzunluk ve boş kanıt reddi testleri CI run #302 ve Android debug/release doğrulaması run #420 üzerinde başarılı.


## Stage 357
- Sözlük araması Türkçe yerel ayarına ek olarak genel Unicode küçük harf eşleştirmesi de uygular.
- Böylece İngilizce alias aramalarında büyük I karakterinin Türkçe noktasız ı dönüşümü nedeniyle oluşan eşleşme kaybı giderilir.
- Türkçe terim araması ve İngilizce alias araması aynı test kümesinde doğrulanır. Genel 'ÖRME' araması tanımlarda da eşleştiği için test tekil sonuç varsayımı yerine hedef terimin sonuçlarda bulunmasını doğrular. CI run #305 ve CI run #418 başarılı.


## Stage 358
- Textile Academy değer zinciri kursunun dört dersi, sözlükteki ilişkili kavram kimlikleriyle eşleştirildi.
- Ders önizlemelerinde ilgili sözlük terimleri gösterilir; elyaf/iplik, dokuma/örme, çözgü/atkı ve terbiye/test konuları arasında kavramsal bağ kurulur.
- İlk test, Academy doğrulayıcısının bilinmeyen relatedTermIds alanını normalize edilmiş modele taşımadığını ortaya çıkardı. Doğrulayıcı artık en fazla 20 benzersiz ilgili terim kimliğini korur; tip bildirimi ve birim testi eklendi. Çapraz bağlantı UI testi CI run #313, model/tip testi CI run #318 ve CI run #431 üzerinde başarılı.


## Stage 359
- Academy ders doğrulayıcısı relatedTermIds alanını tanır, biçim ve benzersizlik kontrollerinden geçirir ve değiştirilemez çıktı modeline taşır.
- Sözlük kimliklerinin gerçekten var olup olmadığını doğrulayan çapraz katalog kontrolü UI sözleşme testinde yapılır.
- Ders modeli, tip bildirimi ve çapraz katalog testi CI run #318 ve CI run #430 üzerinde başarılı.


## Stage 360
- Teknik mimari belgesi güncellendi: 26 terimli taslak sözlük, öğrenme grafiği, Academy-sözlük bağlantıları ve kaynak temelli öğretmen akışı mimariye işlendi.
- Canlı LLM sağlayıcısının henüz bağlı olmadığı ve yalnızca REVIEWED/aktif kanıtların gelecekteki sağlayıcı isteğine girebileceği açıkça belgelendi.
- Mimari dokümantasyon güncellemesi CI run #320 ve CI run #433 üzerinde başarılı.


## Stage 361
- Android gerçek cihaz kabul planına Academy derslerinde sözlük terimi bağlantılarının görünmesi eklendi.
- Dört dersin ilgili kavramları göstermesi ve sözlüğe geçildiğinde DRAFT uyarısının korunması manuel kontrol maddesidir.
- Bu kontrol gerçek cihazda henüz yapılmış sayılmaz; kabul planı CI run #435 üzerinde başarılı.


## Stage 362
- Textile Academy derslerindeki sözlük bağlantıları açıkça "(DRAFT)" etiketiyle gösterilir.
- Taslak terimlerin ders içindeki referans olarak görünmesi, doğrulanmış teknik kaynak oldukları izlenimini oluşturmaz.
- İlk UI testi, ekran şablonundaki metin güncellemesinin uygulanmadığını yakaladı; DRAFT etiketi doğrudan şablonda düzeltildi. Düzeltilmiş CI run #333 ve CI run #445 başarılı.


## Stage 363
- Sözlükte REVIEWED durumuna geçecek terimlerin kaynak kimlikleri bilinen kaynak kataloğunda bulunmak zorundadır.
- Kaynak kimliği biçim kontrolü tek başına yeterli sayılmaz; eksik veya bilinmeyen kaynak kimlikleri kabul edilmez.
- Kaynak kataloğu parametresi ve tip bildirimi eklendi; geçerli/bilinmeyen kaynak referansı testleri güncellendi.
- Mevcut 26 terimin tamamı DRAFT ve kaynak incelemesi bekliyor; doğrulanmış gibi işaretlenmedi.
- Kaynak referansı testleri CI run #331 ve düzeltilmiş CI run #446 üzerinde başarılı.


## Stage 364
- Teknik içerik inceleme protokolü eklendi.
- REVIEWED kararı için güvenilir kaynak, kaynak kataloğunda var olan kimlik, inceleyen kişi ve geçerli tarih zorunlulukları belgelendi.
- Çelişkili veya kapsamı belirsiz kaynaklarda terimin DRAFT kalması ve operasyonel fabrika talimatlarının kapsam dışı olması açıklandı.
- Protokol dokümantasyonu CI run #336 ve CI run #448 üzerinde başarılı.


## Stage 365
- Teknik içerik inceleme protokolü için dokümantasyon sözleşme testi eklendi.
- Test, REVIEWED kapıları, kaynak kataloğu zorunluluğu, DRAFT statüsü ve operasyonel talimatların kapsam dışı olmasını denetler.
- Dokümantasyon sözleşme testi CI run #339 ve CI run #453 üzerinde başarılı.


## Stage 366
- Sözlük kaynak kataloğundaki kimlikler de benzersiz ve geçerli teknik kimlik biçiminde olmak zorundadır.
- Tekrarlanan veya hatalı kaynak kataloğu kimlikleri için ek regresyon testi eklendi.
- Kaynak kataloğu kimlik bütünlüğü testleri CI run #342 ve CI run #455 üzerinde başarılı.


## Stage 367
- Android kabul planındaki sözlük terim sayısı, yeni Tekstil testi kavramı eklendikten sonraki güncel 26 terimle eşitlendi.
- Gerçek cihaz kontrolü güncel katalog boyutuna göre tanımlandı; henüz cihazda çalıştırılmış değildir.
- CI run #457 ve CI run #345 üzerinde başarılı.


## Stage 368
- Textile Academy derslerindeki sözlük terimleri artık etkileşimli düğmelerdir.
- Terim seçildiğinde Teknik Bilgi Merkezi açılır; ilgili terim ve kategorisi arama alanına önceden yerleştirilir.
- Navigasyon, terim kimliğini sözlük kataloğunda doğrular; DRAFT durumu korunur.
- Academy-sözlük gezinme sözleşme testi CI run #465 üzerinde başarılı; CI run #353 sonucu bekleniyor.


## Stage 369
- Android kabul planına Academy dersinden sözlük terimine dokunarak filtrelenmiş arama ekranına geçiş kontrolü eklendi.
- Manuel kontrolde seçilen terimin ve kategorinin otomatik doldurulması doğrulanacak; gerçek cihaz testi henüz yapılmış değildir.
- CI run #467 üzerinde başarılı; CI run #355 sonucu bekleniyor.


## Stage 370
- Textile Academy dersleri için yerel öğrenme ilerlemesi eklendi.
- Kullanıcı dersleri tamamlandı olarak işaretleyebilir, işareti geri alabilir ve tüm ilerlemeyi sıfırlayabilir.
- Yalnızca bilinen ders kimlikleri kabul edilir; yinelenen, bozuk veya bilinmeyen kayıtlar doğrulanmış ilerleme olarak yüklenmez.
- İlerleme yalnızca cihazın yerel depolamasında tutulur; sunucuya gönderilmez ve çalışan performans kaydı oluşturmaz.
- PWA çevrimdışı önbelleği v3'e yükseltildi ve yeni modül önbellek listesine eklendi.
- Çekirdek depolama ve UI testleri CI run #368; Android debug/release paket ve uygulama asset doğrulaması run #480 üzerinde başarılı. Gerçek cihaz kabulü henüz yapılmadı.

## Stage 371
- Academy ders ilerlemesi için ayrı çekirdek sözleşme/regresyon testleri eklendi.
- Testler; yerel depolama, ders tamamlama/geri alma, idempotent güncelleme, sıfırlama, bozuk JSON/schema geri dönüşü, bilinmeyen/tekrarlı kimlik reddi ve değişmez çıktı kontrollerini kapsar.
- Testler cihazdaki öğrenme ilerlemesinin sunucuya veya çalışan performans kaydına dönüşmediği mevcut yerel mimariyi korur.
- GitHub Actions doğrulaması bekleniyor.


## Stage 372
- Academy ilerleme deposu, cihazın yerel depolamasına erişilemediğinde ekranı çökertmeden boş ilerleme durumuna döner.
- Yazma ve sıfırlama hataları kullanıcıya açık durum mesajıyla bildirilir.
- İlerleme nesnesi ve tamamlanan ders listesi değiştirilemez olarak döndürülür.
- Depolama erişim hataları, değiştirilemez çıktı ve UI hata geri bildirimi için regresyon testleri eklendi; CI doğrulaması bekleniyor.

## Stage 373
- Textile Academy yerel ilerleme regresyon testleri ana Node.js CI iş akışına eklendi.
- Backend testlerinden ayrı bir adımda `node --test src/core/academy-progress.test.mjs` çalıştırılır; böylece Academy çekirdek testi artık CI dışında kalmaz.
- Android CI'daki debug/release APK derleme ve paket içeriği denetimleri korunur.
- Bu commit sonrasındaki GitHub Actions sonucu bekleniyor.


## Stage 374
- Yerel öğrenme ilerlemesinin yeniden yükleme sonrası korunması ve bütün Academy derslerine birer kontrol bağlanması için ek sözleşme testleri eklendi.
- Testler tüm kurs/ders kimliklerinin benzersiz olduğunu ve her dersin tek bir tamamlanma kontrolü ürettiğini doğrular.
- Depolama erişim hatası ve yeniden başlatma senaryoları da kapsama alındı; CI doğrulaması bekleniyor.

## Stage 375
- Textile Academy kurs kartlarına yerel ders ilerlemesini gösteren erişilebilir HTML progress göstergesi eklendi.
- Gösterge her kursun gerçek ders sayısını üst sınır olarak kullanır; tamamlanan ders işaretleri değiştikçe mevcut değer güncellenir.
- Ekran okuyucular için kurs adı ve tamamlanan/toplam ders sayısı dinamik aria-label ile duyurulur.
- Kurs katalog sayıları, başlangıç değeri, erişilebilir etiket ve UI güncelleme bağlantısı için sözleşme testi eklendi.
- Node.js CI ve Android debug/release paket doğrulaması bekleniyor; gerçek cihaz kabulü yapılmış sayılmaz.


## Stage 376
- İlerleme doğrulama testinin bilinmeyen ders kimliği için beklediği hata ifadesi ile çekirdek hata metni hizalandı.
- Güncel kodda bilinmeyen ders kimliği "Ders katalogda bulunamadı" mesajıyla reddedilir.
- CI run #501 ve CI run #389 başarılı. Önceki ara koşulardaki hata yalnızca beklenen hata metniyle gerçek metin arasındaki farktan kaynaklandı; güncel ana dal test ve derlemeleri temiz geçti.


## Stage 377
- Textile Academy yerel ilerlemesi için sürümlü JSON yedek dışa/içe aktarma çekirdeği eklendi.
- Yedek yalnızca `TEXORA-AI-ACADEMY-PROGRESS` biçimini ve desteklenen şema sürümünü kabul eder; ders kimlikleri mevcut katalogla yeniden doğrulanır.
- İçe aktarma 64 KB ile sınırlandırılır; bozuk JSON, farklı biçim/sürüm, yinelenen veya bilinmeyen ders kimlikleri reddedilir.
- Tüm doğrulama depolamaya yazmadan önce yapılır; geçersiz yedek mevcut ilerlemeyi değiştirmez.
- Dışa aktarma yalnızca yerel ders tamamlanma kimliklerini içerir; öğrenci hesabı, sunucu senkronizasyonu veya çalışan performans verisi eklenmez.
- Çekirdek yedek/geri yükleme regresyon testleri eklendi. Node ve Android CI doğrulaması bu commit sonrasında takip ediliyor.


## Stage 378
- Textile Academy ilerleme yedeği için uygulama ekranına JSON dışa aktarma ve geri yükleme kontrolleri bağlandı.
- Yedek metni ekranda düzenlenebilir metin alanında gösterilir; kullanıcı metni kopyalayıp saklayabilir veya mevcut yedeği yapıştırabilir.
- Geri yükleme öncesinde Stage 377 çekirdek doğrulaması uygulanır; geçersiz içerik mevcut ilerlemeyi değiştirmez ve durum alanında hata bildirilir.
- Kontroller yerel cihaz deposuyla sınırlıdır; sunucuya yükleme, kullanıcı hesabı veya çalışan performans kaydı eklenmez.
- Erişilebilir ekran sözleşme testi ve mobil yedek kontrol düzenleri eklendi. Node ve Android CI sonuçları takip ediliyor.


## Stage 379
- Tekstil sözlüğündeki 26 taslak terim, kapsamı tanımlanmış aday kaynak kayıtlarıyla ilişkilendirildi.
- CottonWorks eğitim sayfaları; dokuma, örme ve iplik numaralandırma konularına; ISO katalog sayfaları ise kendi test kapsamlarına bağlandı.
- Kaynak kapsamı ve erişim sınırlamaları UI'da gösterilir. Örneğin ISO 3801'in dokuma kumaş kapsamı açıkça belirtilir.
- Kaynak adayı ilişkilendirmesi REVIEWED statüsü vermez; 26 terimin tamamı DRAFT kalır. Yetkili insan incelemesi olmadan doğrulanmış sayılmaz.
- Kaynak kataloğu, UI ve çevrimdışı cache sözleşme testleri CI run #410 ve CI run #522 üzerinde başarılı.


## Stage 380
- Academy yedek metin alanı 64 KB sınırıyla UI katmanında da sınırlandırıldı ve durum açıklamasına bağlandı.
- Yedek oluşturulduğunda metin alanı odaklanıp içeriği seçer; mobil kullanıcı kopyalama adımını kolayca tamamlayabilir.
- PWA çevrimdışı kabuk önbelleği v4'ten v5'e yükseltildi; güncellenen Academy ekranları ve yedekleme kodu eski kabuk önbelleğinde takılı kalmaz.
- Sözleşme testleri erişilebilir alanı, uzunluk sınırını, kopyalama seçimini ve yeni cache sürümünü doğrular.
- Yedekleme yalnızca bu cihazdaki ders ilerlemesini taşır; gerçek fabrika verisi veya sunucu senkronizasyonu kapsam dışıdır.
- İlk CI run #531, cache sürüm testinin eski v4 beklentisini taşıması nedeniyle başarısız oldu; v5 beklentisiyle güncel test CI run #533 ve CI run #426 üzerinde başarılı.

## Stage 381
- Gizlilik notu, Academy ilerleme yedeğinin teknik taslak yedeğinden ayrı olduğunu açıklayacak şekilde güncellendi.
- Android kabul planına Academy ilerleme yedeği oluşturma, geri yükleme ve bozuk yedekte mevcut ilerlemeyi koruma kontrolleri eklendi.
- Uygulama README'sinde ayrı yedek biçimi ve katalog doğrulaması belgelendi.
- CI run #529 ve CI run #417 başarılı.




## Stage 382
- Academy yedeği geri yüklenirken mevcut cihaz ilerlemesinin üzerine yazılacağı açık bir onay penceresiyle bildirilir.
- Kullanıcı iptal ederse içe aktarma hiç başlatılmaz ve mevcut ilerlemenin korunduğu durum mesajında belirtilir.
- Geçerli yedek onaydan sonra; geçersiz yedek ise çekirdek doğrulamasından geçemediği için depoya yazılmaz.
- Onay/iptal davranışı için uygulama sözleşme testi eklendi. CI run #426 ve CI run #538 başarılı.


## Stage 383
- PWA geçişinde eski uygulama-alt-dizin service worker kaydı için geriye dönük temizlik eklendi.
- Yeni uygulama açılışında eski dar kapsamlı kayıt bulunursa unregister edilir; yeni sürüm üst dizindeki güncel worker'ı kaydeder.
- Eski worker güncellendiğinde v1 cache'ini temizler, kaydını kaldırır ve açık uygulama istemcilerini yeniler.
- Android kabul planına eski sürümden yükseltme/çevrimdışı açılış kontrolü eklendi.
- Worker geçişi ve istemci yenileme davranışı için sözleşme testi eklendi; CI run #552 başarılı, CI run #440 sonucu bekleniyor.


## Stage 384
- Academy yerel ilerlemesinin uygulama yeniden açıldığında korunması için depo yeniden oluşturma regresyon testleri eklendi.
- Testler ders işaretlerinin yeni uygulama oturumunda yüklenmesini, geri alma işleminden sonra tekrar açılışta güncel durumun korunmasını ve geri yüklenen JSON yedeğinin yeni depoda okunmasını doğrular.
- Uygulama sözleşme testi, yedek geri yüklemesinin ardından ders tamamlama kontrolleri ve kurs ilerleme çubuklarının aynı oturumda yeniden çizildiğini doğrular.
- Android kabul planına uygulama yeniden açılış kalıcılığı ve geri yükleme sonrası ekran güncelleme kontrolleri eklendi; numaralandırma düzeltildi.
- Bu testler otomatik depo/arayüz sözleşme testleridir; fiziksel Android cihazda kabul testi yapılmış olduğu anlamına gelmez.


## Stage 385
- Eski uygulama-alt-dizin worker'ının yenilediği istemciler yalnızca kendi eski kapsamı içindeki sayfalarla sınırlandırıldı.
- Aynı origin üzerindeki uygulama dışı sayfaların yanlışlıkla yeniden yüklenmesi önlenir.
- Academy ilerlemesinin yeniden başlatma/geri yükleme testleri ve worker geçiş sözleşmesi aynı güncel CI run #552 üzerinde başarılı; CI run #440 bekleniyor.


## Stage 386
- PWA worker kaydı, ServiceWorkerContainer kayıt listeleme API'si bulunmayan veya hata veren tarayıcılarda da yeni üst dizin worker'ını kaydetmeyi dener.
- Eski kayıt temizleme adımı başarısız olsa bile güncel worker kayıt girişimi yapılır; uygulamanın çevrimdışı kabuk güncellemesi sessizce atlanmaz.
- Fallback davranışı için uygulama sözleşme testi eklendi; CI run #556 ve CI run #444 başarılı.


## Stage 387
- Uygulama sürümü 0.3.25-dev olarak ilerletildi.
- Android versionCode 19'dan 20'ye çıkarıldı; Gradle yapılandırması, uygulama sürüm etiketi ve CI APK metadata kontrolü eşitlendi.
- App shell sürüm sözleşmesi güncellendi. İlk Android wrapper testinde workflow sürüm regex'inin eski 0.3.24-dev değerinde kaldığı görüldü; test regex'i de 0.3.25-dev olarak düzeltildi.


## Stage 388
- Android wrapper sözleşme testindeki workflow versionName regex'i 0.3.25-dev ile hizalandı.
- versionCode 20, versionName 0.3.25-dev, uygulama config sürümü ve CI APK metadata kontrolü aynı sürümü bekler.
- Backend sözleşme testleri CI run #566; Android debug ve release APK derlemeleri ile iki paketin versionCode/versionName, SDK ve asset içerik doğrulaması CI run #454 üzerinde başarılı. Release APK imzasızdır; dağıtılabilir nihai paket değildir.


## Stage 389
- Android gerçek cihaz kabul planına uygulama sürüm etiketi 0.3.25-dev ve versionCode 20 kontrolü eklendi.
- CI'da debug/release APK metadata kontrolü otomatik doğrulanır; fiziksel cihazdaki Ayarlar/Uygulama bilgisi kontrolü manuel kabul adımıdır.
- Gerçek cihaz kabulü henüz yapılmış sayılmaz.


## Stage 390
- Android WebView Activity yaşam döngüsü için otomatik sözleşme kapsamı genişletildi.
- Arka plana alma/devam, durum kaydetme/geri yükleme, geri gezinme, Activity kapanırken bekleyen dosya seçici callback'inin iptali, bekleyen dışa aktarma içeriğinin temizlenmesi ve WebView kaynaklarının serbest bırakılması test edilir.
- WebView dış bağlantı yönlendirme kısıtının yaşam döngüsü regresyon testinde de korunduğu doğrulanır.
- Android kabul planına arka plan/ön plan, Activity yeniden oluşturma, dosya seçici iptali ve güvenli kapanış için gerçek cihaz kontrolleri eklendi.
- Otomatik kaynak sözleşme testleri fiziksel cihazda test yapılmış olduğu anlamına gelmez; cihaz kabul maddeleri yayın öncesi beklemededir.


## Stage 391
- Android WebView üst seviye gezinmesi yalnızca güvenilir uygulama ekranı yoluna sınırlandı; aynı appassets origin'indeki uygulama dışı yollar açılmaz.
- Android dosya seçici çağrısı da yalnızca doğrulanmış uygulama ekranı origin'inden kabul edilir.
- Android wrapper sözleşme testleri ve fiziksel cihaz kabul planı güncellendi. İlk test koşusu, çok satırlı Kotlin origin koşuluna göre eski regex kullandığı için başarısız oldu; test ifadesi düzeltildi. Backend CI run #579 başarılı, Android CI run #467 sürüyor.


## Stage 392
- Çevrimdışı uygulama kabuğunun kritik Academy, sözlük, yerel bilgi deposu ve Formula Engine kaynaklarını önbelleğe alması için sözleşme testi eklendi.
- Android Gradle asset senkronizasyonunun src/app, src/core ve üst dizindeki service worker kaynaklarını APK içine taşıdığı da aynı testte kontrol edilir.
- Android kabul planına uçak modu, yerel modül yüklemesi, APK kaynak eşleşmesi ve eksik önbellek kaynağı davranışı kontrolleri eklendi.
- Stage 390 sırasında Android WebView güvenilir yol kuralı güçlendirilirken bir eski regex testi başarısız oldu; test güncel çok satırlı güvenlik kuralıyla hizalandı. Backend CI run #579 ve Android CI run #467 başarılı.


## Stage 393
- Android WebView güvenilir uygulama yolu denetimi path prefix karşılaştırmasından segment bazlı doğrulamaya taşındı.
- Güvenilir yol yalnızca HTTPS, appassets.androidplatform.net, varsayılan/443 portu ve assets/www/app altında en az bir dosya segmentiyle kabul edilir.
- "." ve ".." segmentleri reddedilir; dosya seçici ve Android dosya köprüsü aynı güvenilir origin denetimini kullanır.
- Android wrapper sözleşme testleri port, segment ve traversal sınırlarını doğrulayacak şekilde güncellendi; gerçek cihaz kabul planına negatif yol testi eklendi. Backend CI run #587 ve Android CI run #475 başarılı.


## Stage 394
- Service worker yaşam döngüsü sözleşme testindeki aşırı kaçışlı regex ifadeleri kaldırıldı.
- Install/activate olayları, önbellek asset ekleme, skipWaiting ve clients.claim davranışları doğrudan kaynak sözleşmesi kontrolleriyle doğrulanır.
- Bu düzeltme yalnızca test ifadesini etkiler; service worker çalışma kodu değiştirilmedi.
- Backend CI run #592 ve Android CI run #480 başarılı.


## Stage 395
- Temel öğrenme ekranları için klavye odak göstergesi, skip-link, azaltılmış hareket tercihi ve canlı ilerleme duyurusu sözleşme testleri eklendi.
- Android gerçek cihaz kabul planına TalkBack, ders tamamlama düğmeleri ve kurs ilerleme çubukları için erişilebilirlik kontrolü eklendi.
- Bu maddeler otomatik sözleşme kontrolü ve manuel cihaz kabulü olarak ayrı tutulur; fiziksel TalkBack testi yapılmış sayılmaz.
- Backend CI run #597 ve Android CI run #485 başarılı.


## Stage 396
- Depo README'si güncel sürüm, uygulama yetenekleri, yerel veri ilkeleri, kapsam dışı fabrika operasyonları ve Android derleme koşullarıyla yenilendi.
- README, canlı LLM sağlayıcısının henüz bağlı olmadığını, sözlük terimlerinin DRAFT kaldığını ve CI release APK'sının imzasız olduğunu açıkça belirtir.
- README backend CI run #600 üzerinde başarılı; Android CI run #488 sürüyor.


## Stage 397
- Yerel teknik taslak deposu için depolama yazma hatası sözleşme testi eklendi: kota/erişim hatasında önceki kayıtların değişmeden kaldığı doğrulanır.
- Geçersiz replace yedeğinin içe aktarımı başarısız olduğunda mevcut kaynak ve iddiaların korunması test edilir.
- Android kabul planına depolama alanı hatası ve bozuk yedekle güvenli geri dönüş kontrolleri eklendi.
- Bu testler yalnızca yerel eğitim taslaklarını kapsar; gerçek fabrika operasyon verisi veya sunucu senkronizasyonu eklenmedi.
- Backend CI run #601 başarılı; Android CI run #489 sürüyor.


## Stage 398
- Yerel teknik taslak deposunda temizleme işlemi depolama hatasıyla başarısız olduğunda mevcut snapshot'ın korunması için regresyon testi eklendi.
- Android kabul planına temizleme hatası, veri koruma ve kullanıcıya hata bildirimi kontrolü eklendi.
- Bu güvence yalnızca cihazdaki eğitim amaçlı teknik taslaklara ilişkindir; operasyonel fabrika kayıtları kapsam dışıdır.
- Backend CI run #620 başarılı; Android CI run #508 sürüyor.


## Stage 399
- Yerel teknik taslak deposunda getItem/read hatası boş depo olarak yorumlanmaz; mevcut veri üzerine yazma riski önlenir.
- Okuma hatasının açıkça yüzeye çıkarıldığını ve kaynak ekleme işleminin başarısız kaldığını doğrulayan test eklendi.
- Android kabul planına yerel taslak okuma hatasında veri koruma kontrolü eklendi.
- Backend CI run #620 başarılı; Android CI run #508 sürüyor.


## Stage 400
- Akademi ilerleme deposunda localStorage okuma hatası artık boş ilerleme gibi sunulmaz; açık hata iletisi döndürülür ve mevcut veri üzerine yazılmaz.
- Bozuk JSON/şema da sessizce boş ilerlemeye dönüşmez; yedekle onarım yolu korunur.
- Akademi ekranında ilerleme okunamadığında ders işaretleme, temizleme ve dışa aktarma kontrolleri devre dışı kalır; geçerli yedek içe aktarma açık tutulur.
- Geçici okuma hatası, başarısız yedek geri yükleme ve uygulama ekranındaki kurtarma yolu için testler eklendi.
- Geçerli yedek başarıyla yüklendiğinde devre dışı bırakılmış ders, temizleme ve dışa aktarma kontrolleri yeniden etkinleştirilir; bu kurtarma sonrası UI durumu da sözleşme testine bağlandı.
- Android kabul planına üç gerçek cihaz veri kurtarma senaryosu eklendi. Fiziksel cihaz testi henüz yapılmış sayılmaz.
- Backend CI run #620 başarılı; Android CI run #508 sürüyor.


## Stage 401
- Teknik bilgi taslak yedeğinin uygulama/store yeniden oluşturulduğunda aynı kaynak, iddia ve makine referansı içeriğiyle yüklendiğini doğrulayan devamlılık testi eklendi.
- Yeniden yüklenen yerel teknik iddiaların doğrulanmamış (UNVERIFIED) niteliğini koruduğu ve teknik öğretmenin bunları doğrulanmış kanıt olarak değerlendirmediği güvence altına alındı.
- Akademi ilerleme yedeği ile teknik bilgi taslak yedeğinin karşılıklı içe aktarımı reddedilir; her iki yönde de mevcut kayıtların değişmeden kaldığı test edildi.
- Android kabul planına veri kümesi ayrımı, uygulama yeniden başlatma ve güncelleme sonrası yerel veri devamlılığı kontrolleri eklendi. Fiziksel cihaz doğrulaması henüz yapılmadı.
- Backup biçimi ayrımı ve store yeniden oluşturma testleri CI run #630 ve Android CI run #518 üzerinde başarılı.


## Stage 402
- Yerel teknik taslak deposu için açık şema geçişi eklendi: schemaVersion alanı bulunmayan eski kayıtlar legacy v0 kabul edilir ve v1 biçimine normalize edilir.
- Eski kayıt makine referansları alanını içermiyorsa yalnızca bu legacy biçimde boş listeyle tamamlanır; mevcut kaynak ve iddia verileri korunur.
- İlk başarılı yazma işleminde yerel snapshot schemaVersion: 1 ile kalıcılaştırılır.
- Bilinmeyen/ileri şema sürümleri reddedilir; okuma ve kayıt ekleme girişimleri mevcut ham depolama içeriğini değiştirmez.
- Geriye dönük geçiş, ileri sürüm reddi ve uygulama sözleşmesi testleri eklendi; Android kabul planına dört cihaz kontrolü eklendi.
- Fiziksel Android cihaz testi yapılmış sayılmaz; migration/sözleşme testleri CI run #632/#633 ve birleştirilmiş devamlılık/şema regresyonları backend CI run #636 üzerinde başarılı; Android kabul derlemesi CI run #634 başarılı, son commit için Android CI run #524 sürüyor.


## Stage 403
- Teknik taslak JSON yedeği içe aktarımında schemaVersion alanı bulunmayan eski v0 yedekleri geriye dönük desteklenir.
- Eski biçimde machineReferences alanı yoksa yalnızca legacy v0 için boş listeyle tamamlanır; kaynak ve iddia verileri korunur ve ilk yazmada v1 olarak saklanır.
- İleri/uyumsuz yedek şemaları reddedilir; replace modunda mevcut kayıtların değişmediği doğrulanır.
- Legacy yedek geçişi ve Android kabul maddesi eklendi; backend CI run #639 ve #641 başarılı, Android CI run #530 sürüyor.


## Stage 404
- Geçerli teknik taslak yedeğinin replace modunda içe aktarımı sırasında depolama yazma hatası oluşursa önceki kaynak ve iddiaların korunduğunu doğrulayan regresyon testi eklendi.
- Geçerli Akademi yedeği geri yüklemesinde depolama yazma hatasının mevcut ders ilerlemesini değiştirmediği test edildi.
- Akademi ilerlemesi temizlenirken removeItem hatası oluşursa önceki ilerlemenin korunduğu doğrulandı.
- Android kabul planına üç hata enjeksiyonu ve veri bütünlüğü kontrolü eklendi; gerçek cihaz testi ayrıca yapılmalıdır.
- Backend CI run #647 başarılı; Android CI run #535 sürüyor. Alt testler: backend #643/#644 ve Android #531/#532 başarılı.

## Stage 405
- Yerel teknik taslak JSON yedeği içe aktarma sınırı karakter sayısı yerine UTF-8 bayt uzunluğuyla ölçülür; 2 MB sınırı çok baytlı metinlerde de aşılmaz.
- Karakter sayısı 2.000.000 altında olsa bile UTF-8 boyutu 2 MiB sınırını aşan yedeklerin replace modunda reddedildiği ve mevcut taslakların değişmediği regresyon testi eklendi.
- Bu değişiklik yalnızca eğitim amaçlı yerel yedek doğrulamasıdır; fabrika operasyon verisi veya canlı bağlantı eklenmedi.
- Backend ve Android CI doğrulaması yeni commitler için bekleniyor; Android gerçek cihaz kabulü ayrıca yapılmalıdır.

## Stage 406
- Teknik taslak yedeği içe aktarılırken kaynak, iddia ve makine referansı listelerindeki yinelenen kimlikler artık açıkça reddedilir.
- Aynı içerikli yinelenen kayıtlar dahi Map tabanlı birleştirme sırasında sessizce tekilleştirilmez.
- Merge ve replace modlarının her ikisinde üç kayıt türü için yinelenen kimlik regresyon testleri eklendi; her başarısız denemeden sonra mevcut kaynak, iddia ve makine referansı yedeğinin birebir aynı kaldığı doğrulanır.
- Android kabul planına kontrol 56 eklendi. Kapsam yalnızca yerel eğitim taslaklarıdır; operasyonel fabrika verisi veya canlı bağlantı eklenmedi.
- Backend ve Android CI doğrulaması bu commitler için bekleniyor.


## Stage 407
- Eğitim amaçlı teknik taslak yedeği içe aktarımında iddiaların kaynak bağlantıları, makine referanslarının kaynak bağlantıları ve makine bileşenlerinin kaynak bağlantıları için bütünlük regresyon testleri eklendi.
- Kaynak listesinde bulunmayan kimliklere bağlanan kayıtlar hem merge hem replace modunda reddedilir; başarısız her içe aktarma denemesinden sonra önceki yedek birebir korunur.
- Makine referansı içindeki yinelenen componentId değerleri hem merge hem replace modunda reddedilir; mevcut taslakların değişmediği doğrulanır.
- Android kabul planına kontroller 57 ve 58 eklendi. Bunlar yalnızca eğitim amaçlı yerel teknik referanslardır; canlı fabrika verisi, makine kontrolü veya operasyonel kayıt kapsamı eklenmedi.
- İlk backend CI run #660, test fikstüründe mevcut makine referansı kimliği de çakıştığı için nested component doğrulamasına ulaşmadan başarısız oldu; test fikstüründe yeni makine referansı kimliği kullanılarak düzeltildi. Düzeltme commitinin backend ve Android CI doğrulaması bekleniyor; fiziksel Android cihaz kabulü ayrıca yapılmalıdır.


## Stage 408
- Harici eğitim amaçlı teknik taslak yedeklerinin kendi başına inceleme/kanıt statüsü yükseltemediğini doğrulayan regresyon testi eklendi.
- İçe aktarılan iddialar ve makine referansları REVIEWED ve reviewer metadata ile işaretlenmiş olsa bile UNVERIFIED olarak saklanır; reviewedBy/reviewedAt alanları atılır.
- Makine bileşenlerine iliştirilmiş sahte reviewStatus, reviewedBy ve reviewedAt alanlarının da normalize edilmiş bileşen modeline taşınmadığı doğrulandı.
- Android kabul planına kontrol 59 eklendi. Kapsam eğitim amaçlı yerel teknik referanslarla sınırlıdır.
- Stage 407 backend CI #662 ve #663 başarılıdır. #664, test fikstürü düzeltmesinden önceki commit üzerinde eski test sürümünü çalıştırdığı için başarısızdır; düzeltme commitinin #663 backend doğrulaması başarılıdır. Stage 407 Android CI #550 ve #551 sonuçları henüz kesinleşmemiştir.
- Stage 408 backend ve Android CI doğrulaması bekleniyor; fiziksel Android cihaz kabulü ayrıca yapılmalıdır.


## Stage 409
- Yerel teknik taslak deposu için JSON olarak parse edilebilen ancak kök tipi yanlış olan (null/dizi/sayı), koleksiyon alanları dizi olmayan veya kayıt listelerinde null öğe bulunan bozuk snapshot biçimleri için regresyon testleri eklendi.
- Bozuk yerel snapshot yükleme ve dışa aktarma sırasında hata üretir; depodaki ham veri otomatik boş veriyle değiştirilmez veya üzerine yazılmaz.
- Harici yedeklerde kaynak, iddia ve makine referansı koleksiyonlarının yanlış tipte olması ya da null kayıt içermesi hem merge hem replace modunda reddedilir; önceki yedek birebir korunur.
- Android kabul planına kontroller 60–62 eklendi. Kapsam yalnızca eğitim amaçlı yerel teknik taslakların güvenli yüklenmesi ve içe aktarılmasıdır.
- Stage 408 backend #665, #666 ve #667 başarılıdır. Stage 408 Android #550 ve #551 başarılı; #552–#555 sonuçları son kontrol anında tamamlanmamıştı. Stage 409 CI commitleri için sonuç bekleniyor; fiziksel Android cihaz kabulü ayrıca gereklidir.


## Stage 410
- Akademi ilerlemesi ile eğitim amaçlı teknik taslak deposunun aynı cihaz depolamasında birlikte bulunduğu senaryo için veri alanı izolasyon regresyon testi eklendi.
- Uygulama/store yeniden oluşturulduğunda iki veri kümesinin kendi depolama anahtarlarından geri yüklendiği doğrulanır.
- Teknik taslak deposunu temizlemek, Akademi ilerlemesinin depolama içeriğini değiştirmez; Akademi ders ilerlemesi korunur.
- Teknik taslak yedeğini replace modunda geri yüklemek de Akademi ilerlemesini değiştirmez; geri yüklenen iddia ve makine referanslarının UNVERIFIED niteliği korunur.
- Android kabul planına kontrol 63 eklendi. Test kapsamı yalnızca cihaz içindeki eğitim verilerinin ayrımıdır; fabrika operasyon kaydı veya canlı bağlantı eklenmedi.
- Stage 409 backend CI #668, #669 ve #670 başarılıdır. Stage 409 Android CI #556–#558 son kontrol anında sürüyordu. Stage 410 CI doğrulaması yeni commitler için bekleniyor; fiziksel Android cihaz kabulü ayrıca gereklidir.

## Stage 411
- Yerel teknik bilgi deposunun eski v0 biçiminden v1'e ilk başarılı yazmada geçişi regresyon testiyle doğrulandı; kaynaklar ve iddialar korunur, makine referansı listesi güvenli biçimde eklenir ve sonraki yüklemede aynı kayıtlar okunur.
- Teknik bilgi deposunda desteklenmeyen ileri şema sürümü reddedilir; load, yeni kayıt ve export işlemleri ham depolama içeriğini değiştirmez.
- Akademi ilerleme deposunda desteklenmeyen ileri şema sürümünün sessizce boş ilerlemeye dönüştürülmediği ve sonraki yazma girişiminin mevcut ham veriyi ezmediği test edildi.
- Service worker güncellemesinin yalnızca `burteks-ai-shell-` ad alanındaki eski uygulama kabuklarını temizlemesi; başka CacheStorage alanları ile localStorage içindeki kullanıcı eğitim verilerinin birbirinden ayrı kalması için sözleşme testi eklendi.
- Android kabul planına 64–66 numaralı güncelleme, şema geçişi ve cache namespace izolasyonu kontrolleri eklendi. Bu kontrollerin fiziksel cihazda yapılması ayrıca gereklidir.
- İlk Stage 411 backend CI #678, servis çalışanı testindeki regex ifadesi gereğinden fazla kaçış karakteri içerdiği için 139/140 testle başarısız oldu; uygulama servis çalışanı kuralı doğruydu. Test ifadesi düzeltildi (commit `495b8dcaffba7417147f5e283887f7484e9211b5`). Düzeltme sonrası backend CI #679 başarılıdır. Android CI #564–#566 başarılı; #567–#569 son kontrol anında sürmektedir. Dokümantasyon commitleri için backend CI #680 ve #681 başarılıdır. Android CI #568 ve #569 tamamlanmadan Stage 411 Android doğrulaması kesinleşmiş sayılmaz.
- Kapsam eğitim ve teknik referansla sınırlıdır; canlı fabrika operasyonu, gerçek stok/sipariş/üretim/kalite/bakım kaydı veya makine kontrolü eklenmedi. Fiziksel Android cihaz kabulü henüz yapılmış sayılmaz.


## Stage 412
- Service worker yaşam döngüsü için çalışma zamanı sözleşme testleri eklendi; install aşamasında gerekli uygulama kabuğu dosyaları cache'e eklenmeden yeni worker'ın etkinleşmediği doğrulanır.
- Activate aşamasında yalnızca önceki `burteks-ai-shell-` cache sürümünün silindiği; başka uygulama cache'lerinin ve kullanıcıya ait cache alanlarının korunup istemcilerin yeni worker tarafından devralındığı test edilir.
- Android kabul planına 67 ve 68 numaralı gerçek cihaz kontrolleri eklendi: yeni worker kurulumu, çevrimdışı uygulama kabuğu ve güncelleme sonrası Akademi/teknik taslak verilerinin korunması.
- Testler GitHub Actions backend CI üzerinde çalıştırılacaktır; fiziksel Android cihaz doğrulaması yapılmış sayılmaz. Bu aşamada uygulama kullanıcı verisi anahtarları veya gerçek fabrika operasyon kapsamı değiştirilmedi.


## Stage 413
- Service worker kurulumunda zorunlu uygulama dosyalarının önbelleğe alınması başarısız olursa install işleminin reddedildiği ve `skipWaiting` çağrısının yapılmadığı regresyon testi eklendi; böylece eksik kabukla yeni worker'ın erken etkinleşmesi engellenir.
- Güncelleme/yeniden başlatma yaşam döngüsü simülasyonunda Akademi ilerleme ve teknik bilgi taslaklarının iki ayrı localStorage anahtarıyla aynen korunduğu; yalnızca eski TEXORA-AI kabuk cache'inin silindiği test edilir.
- Android kabul planına 69 ve 70 numaralı testler eklendi: başarısız çevrimdışı güncellemede eski worker'ın korunması ve güncelleme/yeniden başlatma sonrası eğitim verilerinin saklanması.
- Bunlar otomatik çalışma zamanı/sözleşme testleridir; fiziksel Android cihazda güncelleme, çevrimdışı açılış ve veri kalıcılığı henüz doğrulanmış değildir.
- Proje kapsamı değişmedi: canlı fabrika operasyonu, gerçek stok/sipariş/üretim/kalite/bakım kaydı veya makine kontrolü eklenmedi.

- Stage 413 ilk backend CI denemesinde yeni testin beklenen silinecek cache sürümü yanlış yazılmıştı: etkin `v5` korunmalı, eski `v6` silinmeliydi. Üretim service worker kodunda hata bulunmadı; test beklentisi düzeltildi ve yeniden CI doğrulamasına gönderildi.


## Stage 414
- Service worker GET isteklerinde önbellek öncelikli yanıt davranışı için çalışma zamanı testleri eklendi: cache hit durumunda ağ çağrısı yapılmaz, cache miss durumunda aynı URL ile ağ yedeğine geçilir.
- POST ve diğer GET dışı isteklerin service worker tarafından yakalanmadığı ve normal ağ akışına bırakıldığı test edilir.
- Android kabul planına 71–73 numaralı çevrimdışı GET/cache fallback ve GET dışı istek kontrolleri eklendi.
- Stage 413 backend regresyon düzeltmesi CI backend run #689 üzerinde başarılıdır; Stage 413 Android CI ile Stage 414 CI sonuçları henüz beklenmektedir.
- Otomatik testler fiziksel Android cihaz doğrulaması yerine geçmez; cihaz kabulü henüz yapılmadı.


## Stage 415
- Service worker GET cache lookup işlemi genel `caches.match()` yerine yalnızca `burteks-ai-shell-v6` uygulama cache'i üzerinden yapılacak şekilde sınırlandı.
- Böylece aynı URL'nin başka uygulama veya kullanıcı cache alanlarında bulunması TEXORA-AI'nin çevrimdışı yanıtını yanlış içerikle değiştiremez.
- Cache hit ve cache miss testleri, genel CacheStorage aramasının kullanılmadığını ve yalnızca uygulama cache'inin açıldığını doğrulayacak şekilde güncellendi.
- Android kabul planına 74 ve 75 numaralı cache namespace izolasyon kontrolleri eklendi.
- Stage 414 backend CI #691–#693 ve Android CI #579–#581 başarılıdır. Stage 415 değişikliklerinin CI sonuçları beklenmektedir.
- Bu aşama yalnızca PWA çevrimdışı cache izolasyonudur; yerel Akademi/teknik taslak depolaması ve projenin eğitim amaçlı kapsamı değişmedi. Fiziksel Android cihaz testi henüz yapılmadı.

- Stage 415 sırasında cache lookup değişikliğinin eski kurulu sürümle çakışmaması için uygulama kabuğu cache adı v5'ten v6'ya yükseltildi; aktivasyon testleri v4/v5'in silinip v6'nın korunmasını doğrulayacak şekilde güncellendi. İlk CI denemesinde yeni cache.open davranışıyla eski test taklidi uyumsuzdu; test taklidi güncellendi. 


## Stage 416
- Service worker, TEXORA-AI'ye ait v6 cache alanı açılamadığında veya cache lookup hata verdiğinde çevrimiçi GET isteğini aynı URL ile ağa yönlendirir.
- Cache Storage erişim hatasının çevrimiçi uygulama erişimini gereksiz yere kesmesini önleyen çalışma zamanı regresyon testi eklendi.
- Android kabul planına 76 numaralı cache altyapısı hata toleransı kontrolü eklendi; çevrimdışı durumda ağın da erişilememesi ayrı ve beklenen bir durumdur.
- Stage 415 backend CI #700–#702 başarılıdır. Android CI #588–#590 son kontrol anında sürmektedir; Stage 416 CI sonuçları beklenmektedir.
- Fiziksel Android cihaz testi henüz yapılmadı. Eğitim amaçlı uygulama kapsamı korunmuştur.


## Stage 417
- TEXORA-AI v6 cache alanı açıldıktan sonra `cache.match()` işleminin hata vermesi durumunda da aynı URL için ağ yedeğine geçildiği ayrı çalışma zamanı testiyle doğrulanacak.
- Android kabul planına 77 numaralı cache eşleşme hatası toleransı kontrolü eklendi.
- Stage 415 backend CI #700–#702 başarılı, Android CI #588–#590 başarılıdır. Stage 416 backend #703–#705 başarılı; #706 ve Android #591–#594 son kontrol anında devam etmektedir. Stage 417 CI sonuçları beklenmektedir.
- Fiziksel Android cihaz testi henüz yapılmadı; eğitim amaçlı sınırlar korunuyor.


## Stage 418
- Service worker `APP_FILES` önbellek manifesti için bütünlük testi eklendi: liste boş olamaz, yollar yinelenemez, uygulama köküne göreli olmalı ve her dosya gerçekten mevcut olmalıdır.
- Android kabul planına 78 numaralı precache manifest bütünlüğü kontrolü eklendi.
- Stage 416 backend CI #703–#706 başarılıdır; Android #591–#594 sonuçları son kontrol anında tamamlanmamıştı. Stage 417 backend #707–#708 ve Android #595–#596 devam etmektedir. Stage 418 CI sonuçları beklenmektedir.
- Fiziksel Android cihaz testi henüz yapılmadı; canlı fabrika operasyonu veya veri bağlantısı eklenmedi.


## Stage 419
- Ana uygulama giriş dosyası `src/app/main.js` üzerinden yerel JavaScript/ESM import grafiği dolaşılır; her yerel modülün service worker `APP_FILES` listesinde bulunduğu doğrulanır.
- Böylece uygulamaya yeni modül eklenip çevrimdışı önbellek listesine eklenmemesi CI aşamasında yakalanır.
- Android kabul planına 79 numaralı uygulama modül bağımlılık grafiği kontrolü eklendi.
- Stage 416 backend #703–#706 ve Android #591–#594 başarılıdır. Stage 417 backend #707–#709 başarılı, Android #595–#597 başarılıdır. Stage 418 backend #710–#712 başarılı; Android #598–#600 son kontrol anında sürmektedir. Stage 419 CI sonuçları beklenmektedir.
- Fiziksel Android cihaz kabulü yapılmış sayılmaz; proje eğitim ve teknik referans kapsamındadır.


## Stage 420
- Ana uygulama HTML dosyasındaki göreli `href` ve `src` kaynaklarının service worker `APP_FILES` listesinde yer aldığı regresyon testi eklendi.
- Böylece yeni CSS, JavaScript, ikon veya manifest kaynağının HTML'ye eklenip çevrimdışı precache listesinde unutulması CI'da yakalanır.
- Android kabul planına 80 numaralı HTML giriş kaynakları kontrolü eklendi.
- Stage 418 backend CI #710–#712 başarılı, Android #598–#600 başarılıdır. Stage 419 backend #713 başarılı; #714–#715 ve Android #601–#603 son kontrol anında sürmektedir. Stage 420 CI sonuçları beklenmektedir.
- Fiziksel Android cihaz testi henüz yapılmadı; ara APK/ZIP teslim edilmedi.

- Stage 420 ilk backend CI #716, HTML'deki `./manifest.webmanifest` ve benzeri göreli yolları `src/app/` köküne bağlayan test normalizasyonu eksik olduğu için başarısız oldu; uygulama dosyası ve precache girdisi mevcuttu. Test yolu düzeltildi; yeniden CI doğrulaması bekleniyor.


## Stage 421
- Android Gradle `syncWebAssets` kaynak/hedef eşlemesi, service worker `APP_FILES` listesindeki tüm dosyalar üzerinden sözleşme testiyle doğrulanır; app/core dosyalarının doğru paket köküne kopyalanması ve service worker'ın kök konumu kontrol edilir.
- WebViewAssetLoader başlangıç URL'sinin Gradle paket yapısıyla eşleştiği test edilir.
- Android WebView DOM storage, Activity durum kaydetme/geri yükleme ve Akademi/teknik taslakların ayrı localStorage anahtarlarıyla kullanımı birlikte kontrol edilir; normal yaşam döngüsünde WebView depolamasını temizleyen çağrılar bulunmamalıdır.
- Android kabul planına 81–83 numaralı paketleme, depolama ve fiziksel doğrulama maddeleri eklendi.
- Stage 420 backend CI #719–#720 ve Android CI #606–#608 başarılıdır. Stage 421 otomatik CI sonuçları bu commitler için beklenmektedir.
- Bu aşamadaki sözleşme testleri gerçek cihazda uygulama yeniden başlatma/güncelleme testi değildir. Fiziksel Android kabulü ayrıca yapılmalıdır; ara APK/ZIP teslim edilmez.


## Stage 422
- Android WebView service worker isteklerinin WebViewClient callback'inden ayrı bir API ile yakalandığı dikkate alınarak ServiceWorkerControllerCompat / ServiceWorkerClientCompat entegrasyonu eklendi.
- İstemci, WebView oluşturulmadan önce ve ilgili WebView özellikleri destekleniyorsa kaydedilir; worker'ın uygulama kabuğu, core modülleri ve kök service-worker dosyası WebViewAssetLoader üzerinden sunulur.
- Service worker istekleri için izin verilen URI alanı yalnızca HTTPS appassets.androidplatform.net/assets/www/ altında app/core dosyaları ve kök service-worker.js ile sınırlandırıldı; sayfa navigasyonu için mevcut app yolu kontrolü ayrıca korunur.
- Android sözleşme testine API özelliği kontrolü, istemcinin zamanlaması, güvenilir URI kapsamı ve asset-loader yönlendirmesi eklendi; Android kabul planına 84–85 numaralı kontroller eklendi.
- Resmî AndroidX belgeleri istemcinin worker etkinleşmeden önce kurulmasını ve SERVICE_WORKER_SHOULD_INTERCEPT_REQUEST desteğinin kontrol edilmesini belirtir.
- Stage 421 backend CI #724 ve Android CI #612 başarılıdır. Stage 422 CI sonuçları yeni commitler için beklenmektedir; fiziksel Android cihazda çevrimdışı ilk kurulum testi henüz yapılmadı.


## Stage 423
- Android CI APK içerik denetimi örnek dosyalarla sınırlı kalmayacak şekilde genişletildi; debug ve release APK'larının her ikisinde service worker APP_FILES listesindeki bütün app/core varlıkları ve kök service-worker.js aranır.
- Paket içeriği Python zipfile ile gerçek APK ZIP girdilerinden kontrol edilir; eksik tek bir dosya CI adımını başarısız kılar ve bulunan dosya sayısı raporlanır.
- Android sözleşme testine APK manifestinin tam dosya envanterini denetlediğini doğrulayan kontrol eklendi; Android kabul planına 86 numaralı kontrol eklendi.
- Stage 422 backend CI #725–#728 ve Android CI #613–#616 başarılıdır. Stage 423 CI sonuçları beklenmektedir.
- Bu aşamada APK yalnızca CI ortamında derlenip içeriği doğrulanır; kullanıcıya ara APK/ZIP sunulmaz ve fiziksel cihaz testi yapılmış sayılmaz.


## Stage 424
- Android uygulamasının WebView başlangıç URL'si, main.js içindeki göreli service-worker kayıt adresi ve worker'ın varsayılan scope'u URL çözümlemesiyle birlikte doğrulanır.
- APP_FILES içindeki her uygulama/çekirdek dosyasının appassets.androidplatform.net origin'i ve /assets/www/ worker scope'u içinde kaldığını denetleyen regresyon testi eklendi; scope dışına çıkan veya farklı origin'e çözülen kaynaklar reddedilir.
- Android kabul planına 87 numaralı native origin ve service-worker scope bütünlüğü kontrolü eklendi.
- Stage 423 backend CI #729–#730 ve Android CI #617–#620 başarılıdır; dokümantasyon commitinin backend CI #731 çalışması son kontrol anında bağımlılık kurulumundaydı. Stage 424 CI sonuçları beklenmektedir.
- Fiziksel Android cihazda çevrimdışı ilk açılış ve güncelleme kabulü henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 425
- Android WebViewAssetLoader için özel PathHandler katmanı eklendi; AndroidX AssetsPathHandler üzerinden açılan dosyaların yanıt MIME türü gerekli web kaynaklarında açıkça normalize edilir.
- .js ve .mjs dosyaları text/javascript, .webmanifest application/manifest+json ve .json application/json olarak sunulur; böylece JavaScript module strict MIME kontrolü ve PWA manifest türü Android'in uzantı eşlemesine bırakılmaz.
- Android sözleşme testine JavaScript modülü, web manifest ve JSON MIME eşlemesi kontrolleri eklendi; Android kabul planına 88–89 numaralı kontroller eklendi.
- Stage 424 backend CI #733–#735 ve Android CI #621–#623 başarılıdır. Stage 425 CI sonuçları yeni commitler için beklenmektedir.
- Fiziksel Android WebView üzerinde modül yükleme ve manifest algılama testi henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 426
- Android yerel asset yanıtlarında JavaScript modülleri (.js/.mjs), web manifest ve JSON içerikleri için UTF-8 encoding açıkça atanır; MIME türü ile karakter kodlaması birlikte sabitlenir.
- Türkçe karakter içeren eğitim kataloğu ve tr-TR manifest üzerinden UTF-8 modül/metadata sözleşme testi eklendi; WebViewAssetLoader ve servis çalışanı isteklerinin aynı MIME-aware loader'ı kullandığı kontrol edilir.
- Android kabul planına 90 numaralı UTF-8 içerik bütünlüğü kontrolü eklendi.
- Stage 425 düzeltme commitinde backend CI #740 ve Android CI #628 başarılıdır. Önceki #736–#739 backend denemeleri eski testte AssetPathHandler değişikliğine uyarlanmamış bir assertion nedeniyle başarısız oldu; test beklentisi güncellendi ve sonraki CI başarılıdır.
- Stage 426 CI sonuçları beklenmektedir; gerçek Android WebView karakter/çalıştırma testi fiziksel cihazda ayrıca yapılmalıdır.


## Stage 427
- Stage 426 MIME/UTF-8 testlerinde Kotlin `when` bloklarının çok satırlı biçimi için eski tek satır regex beklentisi bulundu; uygulama MIME eşlemesi mevcutken test bu nedenle başarısız oldu.
- JavaScript, webmanifest ve JSON MIME dalları artık blok biçimini kabul eden, ancak ilgili uzantı ve MIME atamasını açıkça doğrulayan sözleşme ifadeleriyle test edilir.
- Android kabul planına 91 numaralı test dayanıklılığı kontrolü eklendi; proje durum başlığındaki aşama numarası güncellendi.
- Stage 425 düzeltme sonrası backend CI #740 ve Android CI #628 başarılıdır. Stage 426 backend #741–#744 eski MIME test regex'i nedeniyle başarısız; yeni düzeltme CI ile doğrulanacak. Android #629–#632 sonuçları ayrıca izlenmektedir.
- Fiziksel Android cihazda gerçek WebView modül yükleme/manifest algılama ve çevrimdışı testler henüz yapılmadı. Ara APK/ZIP teslim edilmez.


## Stage 428
- Android WebViewAssetLoader özel PathHandler MIME eşlemesi HTML/HTM, CSS ve SVG kaynaklarını da açık türlerle sunacak şekilde genişletildi.
- HTML text/html, CSS text/css ve SVG image/svg+xml + UTF-8 olarak döndürülür; JS/ESM, webmanifest ve JSON eşlemeleri korunur.
- Android sözleşme testine üç yeni MIME dalı eklendi; Android kabul planına 92 numaralı kontrol eklendi.
- Stage 427 backend CI #745–#746 başarılı; Android #633–#634 sonuçları son kontrol anında sürmektedir. Stage 427 Android ve Stage 428 CI sonuçları beklenmektedir.
- Gerçek cihazda WebView MIME/çevrimdışı kabul testi henüz yapılmadı; ara APK/ZIP sunulmaz.


## Stage 429
- Android CI APK envanter denetimi, debug ve release paketlerinde APP_FILES varlıklarının yalnızca bulunmasını değil, ZIP içinde tam bir kez bulunmasını da kontrol edecek şekilde güçlendirildi.
- Python Counter ile eksik ve yinelenen app-shell girdileri ayrı ayrı raporlanır; iki APK varyantı da aynı kontrolü geçmelidir.
- Android sözleşme testine benzersiz APK girdisi kontrolü eklendi; kabul planına 93 numaralı kontrol eklendi.
- Stage 427 backend CI #745–#747 ve Android CI #633–#635 başarılıdır. Stage 428 backend CI #748–#751 başarılı; Android CI #636, #637, #638 ve #639 sonuçları son kontrol anında devam etmektedir. Stage 429 CI sonuçları beklenmektedir.
- Gerçek Android cihaz testi henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 430
- Android Gradle web asset kopyalama görevinin `Sync` türünde olduğu ve `preBuild` öncesinde çalıştığı otomatik sözleşme testiyle doğrulanır.
- App, core ve kök service-worker kaynak/hedef eşlemesi birlikte kontrol edilir; Gradle Sync semantiği sayesinde artık kaynakta bulunmayan eski varlıkların hedef APK varlık ağacında kalmaması güvence altına alınır.
- Android kabul planına 94 numaralı eski/kalıntı asset temizliği kontrolü eklendi.
- Stage 429 backend CI #753–#755 başarılıdır; ilk #752 koşusu test dosyası güncellemesinden önceki committe eski assertion nedeniyle başarısız oldu. Android CI #640–#643 başarıyla tamamlandı. Stage 430 CI sonuçları beklenmektedir.
- Gerçek Android cihaz kabulü henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 431
- Android JavaScript dosya köprüsünün eğitim amaçlı teknik taslak yedeği dışa aktarma sınırları için sözleşme testi eklendi: 2 MB içerik sınırı, güvenilir app origin kontrolü, güvenli dosya adı, kullanıcı onaylı dosya hedefi ve UTF-8 yazımı.
- Dosya seçicinin yalnızca güvenilir uygulama origin'inden açılması ve uygulama içe aktarma tarafındaki 2 MB sınırı/şema doğrulama çağrısı birlikte denetlenir.
- Android kabul planına 95 numaralı yedek köprüsü güvenlik kontrolü eklendi; gerçek fabrika verisi veya canlı entegrasyon kapsamı eklenmedi.
- Stage 430 backend CI #756–#758 başarılıdır; Android CI #644–#646 başarılıdır. Stage 431 CI sonuçları beklenmektedir.
- Fiziksel Android dosya seçici/gerçek dosya yazımı testi henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 432
- Teknik bilgi yedeği içe aktarma alanının `application/json` ve `.json` dosyalarıyla sınırlandığı, Android dosya seçicisinin yalnızca güvenilir uygulama origin'inden açıldığı ve seçilen dosyanın boyut sınırının metin okunmadan önce kontrol edildiği doğrulanır.
- Android manifestinde geniş depolama veya medya okuma izinleri bulunmadığı da sözleşme testine eklendi; kullanıcı dosyası Android'in belge seçicisiyle seçilir.
- Android kabul planına 96 numaralı JSON-only yedek içe aktarma kontrolü eklendi.
- Stage 431 backend CI #759–#761 ve Android CI #647–#649 başarılıdır. Stage 432 CI sonuçları beklenmektedir.
- Fiziksel cihazda gerçek dosya seçici ve yedek içe aktarma testi henüz yapılmadı; ara APK/ZIP sunulmaz.


## Stage 433
- Android dışa aktarma köprüsündeki sınırın karakter sayısına göre değil UTF-8 bayt sayısına göre uygulanması için düzeltme yapıldı. Türkçe karakter ve emoji içeren yedeklerde karakter sayısı ile gerçek dosya boyutu farklı olabileceğinden, bu fark içe aktarma sınırını aşan dosyalar üretebilirdi.
- Köprü artık metni UTF-8 bayt dizisine bir kez dönüştürür, 2.000.000 bayt sınırını uygular ve doğrulanan aynı bayt dizisini kullanıcı seçtiği dosyaya yazar. Böylece dışa aktarma sınırı uygulamadaki dosya içe aktarma sınırıyla eşleşir.
- Android sözleşme testine UTF-8 bayt sınırı ve aynı baytların yazılması kontrolü; kabul planına 97 numaralı kontrol eklendi.
- Stage 432 backend CI #762–#764 ve Android CI #650–#652 başarılıdır. Stage 433 CI sonuçları beklenmektedir.
- Gerçek Android dosya seçici ve Türkçe içerikli yedek dosyası fiziksel cihazda henüz test edilmedi; ara APK/ZIP teslim edilmez.


## Stage 434
- Android teknik yedek dışa aktarma köprüsünde aynı anda birden fazla dosya seçici açılması engellendi; bekleyen yedek içeriği varsa yeni istek UI thread üzerinde güvenli biçimde reddedilir.
- Kullanıcı seçimi/iptali, dosya oluşturma başlatma hatası ve Activity kapanışı durumlarında bekleyen içeriğin temizlenmesi sözleşme testiyle doğrulanır.
- Android kabul planına 98 numaralı tek bekleyen dışa aktarma kontrolü eklendi.
- Stage 433 backend CI #770–#771 ve Android CI #658–#659 başarılıdır. Stage 434 CI sonuçları beklenmektedir.
- Fiziksel Android dosya seçicisiyle eşzamanlı tıklama testi henüz yapılmadı; ara APK/ZIP sunulmaz.


## Stage 435
- Android yedek dışa aktarma sonucu artık kullanıcıya üç ayrı durumda bildirilir: dosya başarıyla yazıldı, kullanıcı dosya seçiciyi iptal etti veya hedefe yazma başarısız oldu.
- Native katman yalnızca sabit `success` / `cancelled` / `error` kodlarını, güvenilir uygulama origin'i doğrulandıktan sonra CustomEvent ile yayınlar. Web katmanı mesajları `textContent` ile gösterir; dinamik metin JavaScript koduna eklenmez.
- Hedef URI için `openOutputStream` null döndürürse sessiz başarı sayılmaz; hata durumu kullanıcıya bildirilir. Android sözleşme testi ve kabul planı 99 numaralı kontrolle güncellendi.
- Stage 434 backend CI #772–#776 ve Android CI #660–#664 başarılıdır. Stage 435 CI sonuçları beklenmektedir.
- Fiziksel cihazda başarı/iptal/yazma hatası kullanıcı akışı henüz test edilmedi; ara APK/ZIP sunulmaz.


## Stage 437
- Web uygulama kabuğundaki APP_CONFIG.version, Android Gradle versionName ve Android CI APK aapt kontrolündeki versionName/versionCode değerlerinin aynı sürüm tanımını kullandığını doğrulayan sözleşme testi eklendi.
- versionCode değerinin pozitif tam sayı olması ve sürüm adı/kodunun APK doğrulama adımına taşınması denetlenir; sürüm yükseltmelerinde Android/web sürüm uyuşmazlığı CI'da yakalanır.
- Android kabul planına 101 numaralı sürüm metadata tutarlılığı kontrolü eklendi.
- Stage 436 backend CI #788 ve Android CI #676 başarılıdır. Stage 437 backend CI #789–#791 ve Android CI #677–#679 başarılıdır.
- Bu aşama yalnızca sürüm tutarlılığı denetimidir; nihai imzalama ve gerçek cihaz kabulü tamamlanmış değildir. Ara APK/ZIP teslim edilmez.


## Stage 438
- Android launcher adı, Android string resource, APP_CONFIG.name ve PWA manifest name/short_name alanlarının aynı ürün kimliğini göstermesi doğrulanır.
- APP_CONFIG.locale ile web manifest lang eşleşmesi ve Android RTL desteği sözleşme testine eklendi; kabul planına 102 numaralı uygulama kimliği/dil kontrolü eklendi.
- Stage 437 backend CI #789–#791 ve Android CI #677–#679 başarılıdır. Stage 438 backend CI #792–#794 ve Android CI #680–#682 başarılıdır.
- Fiziksel Android launcher ve PWA kurulum görünümü testi henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 439
- Android yedek dışa aktarma dosya seçicisi sistem tarafından başlatılamazsa (ör. uygun belge sağlayıcısı bulunmaması veya Activity başlatma hatası) bekleyen içerik temizlenir ve artık kullanıcıya sabit `error` sonucu bildirilir.
- Önceki davranışta bu istisna sessizce yakalanıyordu; kullanıcı dışa aktarma işleminin neden tamamlanmadığını göremiyordu. Android sözleşme testi ve kabul planına 103 numaralı kontrol eklendi.
- Stage 438 backend CI #792–#794 ve Android CI #680–#682 başarılıdır. Stage 439 backend CI #799 ve Android CI #687 başarılıdır.
- Gerçek cihazda belge sağlayıcısı başlatma hatası henüz tetiklenip doğrulanmadı; ara APK/ZIP teslim edilmez.


## Stage 440
- Android launcher icon'unun Manifest'te tanımlı drawable vector kaynağına çözülmesi ve PWA manifestindeki her ikonun uygulama içindeki gerçek SVG varlığına karşılık gelmesi denetlenir.
- PWA ikonlarının service worker önbellek listesine dahil edilmesi de doğrulanır; böylece çevrimdışı açılışta ikon dosyası eksik kalmaz. Android kabul planına 104 numaralı kontrol eklendi.
- Stage 439 backend CI #799 ve Android CI #687 başarılıdır. Stage 440 backend CI #803 ve Android CI #691 başarılıdır.
- Gerçek cihaz ana ekranı/launcher ikon görünümü henüz fiziksel cihazda gözle kontrol edilmedi; ara APK/ZIP teslim edilmez.


## Stage 441
- PWA manifestine açık `scope: "./"` tanımı eklendi; uygulama başlangıç URL'sinin kendi uygulama dizininde kalması tarayıcı varsayılanlarına bırakılmıyor.
- Otomatik sözleşme testi `start_url`, `scope`, `display`, HTML manifest bağlantısı ve tema renginin birbiriyle tutarlı olduğunu denetler. Android kabul planına 105 numaralı kontrol eklendi.
- Stage 440 backend CI #803 ve Android CI #691 başarılıdır. Stage 441 backend CI #804–#806 ve Android CI #692–#694 başarılıdır.
- PWA yükleme/ana ekrana ekleme davranışı fiziksel Android cihazda henüz doğrulanmadı; ara APK/ZIP teslim edilmez.


## Stage 442
- PWA manifestine açık `id: "./"` alanı eklendi. Böylece kurulu PWA'nın kimliği yalnızca başlangıç URL'sinin biçimine veya fragment bölümüne bağlı kalmaz.
- Otomatik test, PWA kimliğinin aynı origin'de ve tanımlı uygulama scope'u içinde kaldığını; başlangıç URL'sinin de scope dışına çıkmadığını doğrular. Android kabul planına 106 numaralı kontrol eklendi.
- Stage 441 backend CI #804–#806 ve Android CI #692–#694 başarılıdır. Stage 442 backend CI #808–#811 ve Android CI #696–#699 başarılıdır.
- Gerçek Android tarayıcıda mevcut PWA kurulumunun yeni kimlikle güncellenme davranışı fiziksel cihazda henüz test edilmedi; ara APK/ZIP teslim edilmez.


## Stage 443
- Android manifest güvenlik sözleşmesi güçlendirildi: uygulama yedeklemesi kapalı, cleartext trafik kapalı, RTL desteği açık ve launcher dışındaki service/receiver/provider bileşenleri yasak.
- Gereksiz INTERNET izninin eklenmediği de aynı testte doğrulanır; uygulamanın mevcut yerel/çevrimdışı çalışma mimarisi korunur. Android kabul planına 107 numaralı kontrol eklendi.
- Stage 442 backend CI #808–#811 ve Android CI #696–#699 başarılıdır. Stage 443 ilk backend koşuları manifest test regex kaçış hatası nedeniyle başarısız oldu; test düzeltildi ve yeni CI #815 / Android #703 bekleniyor.
- Bu kontroller manifest sözleşmesini doğrular; fiziksel cihazda güvenlik testi veya nihai release imzası henüz tamamlanmış değildir. Ara APK/ZIP teslim edilmez.


## Stage 444
- Teknik bilgi JSON yedeği içe aktarma alanının dosya seçimini JSON ile sınırlandırması ve 2.000.000 bayt sınırını dosya içeriği okunmadan önce uygulaması için otomatik sözleşme testi eklendi.
- Boyut sınırını aşan dosyada input sıfırlanır; normal içe aktarma denemelerinin sonunda da dosya alanı temizlenerek aynı dosyanın tekrar seçilebilmesi sağlanır. Android kabul planına 108 numaralı kontrol eklendi.
- Stage 443 manifest sözleşme testindeki ilk CI hatası ürün kodu değil, test regex'inde fazla kaçış karakteriydi; düzeltme sonrası backend CI #815 ve Android CI #703 bekleniyor.
- Gerçek Android dosya seçicisiyle JSON içe aktarma akışı fiziksel cihazda henüz doğrulanmadı; ara APK/ZIP teslim edilmez.


## Stage 445
- Uygulama HTML kabuğunun Content Security Policy (CSP) kuralları için otomatik güvenlik testi eklendi. Script, bağlantı, varsayılan kaynak, nesne, base URI ve form hedefi yalnızca yerel uygulama origin'iyle sınırlandırılır.
- `unsafe-eval` ve uzak HTTPS kaynak izni eklenmesi CI'da yakalanır. Android kabul planına 109 numaralı kontrol eklendi.
- Stage 443 backend CI #815 ve Android CI #703 başarılıdır. Stage 444 son düzeltme sonrası backend CI #819 ve Android CI #707 beklenmektedir.
- CSP sözleşmesi otomatik olarak denetlenir; gerçek cihazda ağ trafiği penetrasyon testi henüz yapılmadı. Ara APK/ZIP teslim edilmez.


## Stage 446
- Uygulama kaynaklarında satır içi stil kullanımı bulunmadığı doğrulandı; bu nedenle CSP `style-src` kuralındaki `unsafe-inline` izni kaldırıldı ve yalnızca `'self'` bırakıldı.
- CSP sözleşme testi, `style-src` değerinin yalnızca yerel origin olmasını ve hiçbir CSP direktifinde `unsafe-inline` bulunmamasını da denetler. Android kabul planına 110 numaralı kontrol eklendi.
- Stage 445 CI sonuçları ve Stage 444 dosya içe aktarma testi son assertion düzeltmesi sonrası yeniden çalışmaktadır.
- Gerçek Android WebView'da CSS görünümü ve dosya içe aktarma henüz fiziksel cihazda doğrulanmadı; ara APK/ZIP teslim edilmez.


## Stage 447
- App giriş HTML dosyasının sıkı CSP ile uyumlu kalması için sözleşme testi eklendi: yalnızca yerel `main.js` modül betiği, boş inline script içeriği, inline olay işleyicisi bulunmaması ve uzak script/link kaynağı bulunmaması doğrulanır.
- Android kabul planına 111 numaralı CSP uyumlu HTML giriş kontrolü eklendi.
- Stage 445 backend CI #829 ve Android CI #721 başarılıdır. Stage 446 backend CI #830 ve Android CI #718 başarılıdır. Stage 447 backend CI #834 ve Android CI #722 başarılıdır.
- Fiziksel cihazda WebView CSP davranışı henüz doğrulanmadı; ara APK/ZIP teslim edilmez.


## Stage 448
- App shell HTML/CSS kaynaklarında yapılan son güvenlik güncellemelerinin mevcut kurulumlara da ulaşması için service worker cache anahtarı `burteks-ai-shell-v6` sürümünden `v7` sürümüne yükseltildi.
- Aktivasyon testleri eski v4/v5/v6 cache alanlarının temizlenmesini, yeni v7 alanının korunmasını ve başka uygulamaların cache alanlarına dokunulmamasını doğrulayacak şekilde güncellendi. Android kabul planına 112 numaralı cache rollover kontrolü eklendi.
- Stage 446 backend CI #830 ve Android CI #718 başarılıdır. Stage 447 backend CI #834 ve Android CI #722 başarılıdır.
- Fiziksel cihazda mevcut PWA'nın güncel cache'e geçişi henüz test edilmedi; ara APK/ZIP teslim edilmez.


## Stage 449
- Beş ana uygulama ekranı (ana sayfa, hesaplamalar, Textile Academy, Teknik Bilgi Merkezi, AI Teknik Öğretmen) ve gezinme bileşenleri render edilerek satır içi `on...` olay işleyicisi veya `style` niteliği üretmedikleri otomatik testle doğrulanır.
- Bu kontrol, sıkı CSP altında tüm etkileşimlerin yerel JavaScript olay dinleyicileri üzerinden çalışmasını korur. Android kabul planına 113 numaralı kontrol eklendi.
- Stage 447 backend CI #834 ve Android CI #722 başarılıdır. Stage 448 backend CI #835 ilk v7 geçişinde eski cache beklentileri nedeniyle başarısız oldu; güncel testlerle #836–#838 ve Android #723–#726 başarılıdır. Stage 449 CI sonuçları beklenmektedir.
- Fiziksel cihazda CSP ve ekran etkileşimleri henüz doğrulanmadı; ara APK/ZIP teslim edilmez.


## Stage 450
- Klavye erişilebilirliği için app shell atlama bağlantısının `#app-main` hedefine yönelmesi, ana içeriğin odak alabilmesi ve beş ana rotanın her birinde tam olarak bir `aria-current="page"` işaretçisi bulunması doğrulanır.
- Android kabul planına 114 numaralı klavye gezinmesi/aktif rota erişilebilirlik kontrolü eklendi.
- Stage 449 backend CI #844 ve Android CI #732 başarılıdır.
- Gerçek cihazda ekran okuyucu ve fiziksel klavye kabul testi henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 451
- Android ana Activity için `windowSoftInputMode="adjustResize"` eklendi. Böylece teknik hesaplama, arama ve bilgi girişi alanlarında yazılım klavyesi açıldığında WebView görünür alanının yeniden boyutlandırılması istenir.
- Manifest sözleşme testine klavye yeniden boyutlandırma ve donanım hızlandırma kontrolü; Android kabul planına 115 numaralı kontrol eklendi.
- Stage 449 backend CI #844 ve Android CI #732 başarılıdır. Stage 450 backend CI #847 ve Android CI #735 sonuçları beklenmektedir. Stage 451 backend CI #852 ve Android CI #740 başarılıdır. İlk sözleşme testi dosya değişkenini yanlış adlandırdığı için başarısız oldu; test manifest dosyasını doğru değişkenle okur hâle getirildi ve son CI başarılıdır.
- Fiziksel cihazda klavye aç/kapat ve form görünürlüğü testi henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 452
- Teknik Bilgi Merkezi durum mesajı, Akademi öğrenme ilerlemesi ve sözlük terim sayacı ekran okuyucular için `role="status"`, `aria-live="polite"`, `aria-atomic="true"` nitelikleriyle işaretlendi.
- Sözleşme testine üç durum alanının da bu erişilebilir duyuru semantiğini koruduğu kontrolü; Android kabul planına 116 numaralı kontrol eklendi.
- Stage 450 backend CI #847 ve Android CI #735 başarılıdır. Stage 451 backend CI #852 ve Android CI #740 başarılıdır. Stage 452 CI sonuçları beklenmektedir.
- Ekran okuyucu ile gerçek cihaz kabul testi henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 453
- Mobil app shell için ekran kesikleri/güvenli alan desteği sözleşme testi eklendi: viewport `viewport-fit=cover`, alt gezinme `env(safe-area-inset-bottom)` ve 520/760 px responsive kırılımları doğrulanır.
- Android kabul planına 117 numaralı safe-area ve responsive viewport kontrolü eklendi.
- Stage 451 backend CI #852 ve Android CI #740 başarılıdır. Stage 452 backend CI #858 başarılıdır; Android CI #746 son kontrol anında sürmektedir. Stage 453 CI sonuçları beklenmektedir.
- Farklı ekran kesikleri ve fiziksel ekran boyutlarında gerçek cihaz doğrulaması henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 454
- App shell üst güvenli alanı artık `env(safe-area-inset-top)` ile hesaba katıyor. Çentikli ekranlarda üst başlık alanının sistem alanıyla çakışması önlenir; alt gezinmenin mevcut `safe-area-inset-bottom` desteği korunur.
- Responsive sözleşme testine üst safe-area padding kontrolü; Android kabul planına 118 numaralı üst/alt güvenli alan kontrolü eklendi.
- Stage 452 backend CI #858 ve Android CI #746 başarılıdır. Stage 453 backend CI #861 ve Android CI #749 başarılıdır.
- Farklı çentik/ekran biçimlerinde gerçek cihaz doğrulaması henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 455
- Yatay yönelimde sol/sağ çentik ve ekran kesikleri için app shell yatay padding'i `max(20px, env(safe-area-inset-left/right))` ile güncellendi. Güvenli alan desteği olmayan ekranlarda da 20 px minimum boşluk korunur.
- Safe-area testine sol/sağ padding kontrolü ve Android kabul planına 119 numaralı yatay güvenli alan kontrolü eklendi.
- Stage 453 backend CI #861 ve Android CI #749 başarılıdır. Stage 454 backend CI #862–#865 ve Android CI #750–#753 sonuçları son kontrol anında çalışmaktadır. Stage 455 CI sonuçları beklenmektedir.
- Yatay yönelim ve farklı ekran kesiklerinde fiziksel cihaz testi henüz yapılmadı; ara APK/ZIP teslim edilmez.


## Stage 456
- Android status bar ve navigation bar renklerinin HTML/PWA `theme-color` değeriyle aynı olması için sözleşme testi eklendi; koyu sistem çubuğunda açık status bar ikonları da doğrulanır.
- Android kabul planına 120 numaralı native/web sistem çubuğu tema tutarlılığı kontrolü eklendi.
- Stage 453 backend CI #861 ve Android CI #749 başarılıdır. Stage 454 backend CI #862–#865 başarılı; Android CI #750–#753 son kontrol anında sürmektedir. Stage 455/456 CI sonuçları beklenmektedir.
- Gerçek cihazda status/navigation bar görünümü ve ikon kontrastı henüz gözle test edilmedi; ara APK/ZIP teslim edilmez.


## Stage 457
- Proje durum belgesinin başlık sürümü, içerikte kayıtlı en güncel aşamayla tutarlı olacak şekilde Stage 456 olarak düzeltildi. Bu, Stage 457 kapsamında yapılan kayıt bütünlüğü düzeltmesidir.
- README ve Android CI yapılandırmasındaki sürüm metadata'sı v0.3.25-dev / versionCode 20 ile uyumludur.
- Stage 456 CI sonuçları bu kontrol sırasında yeniden doğrulanmadığından başarılı olarak raporlanmaz.
- Android gerçek cihaz kabulü, son imzalama ve teknik içerik incelemesi halen tamamlanmamıştır. Ara APK/ZIP teslim edilmez.


## Stage 459
- Android WebView Activity yeniden oluşturma akışına yönelik sözleşme testi eklendi: kayıtlı navigasyon durumu önce restoreState ile denenir, yalnızca geri yükleme başarısızsa başlangıç URL'si yüklenir.
- Activity save-state ve destroy sırasında callback/ WebView kaynak temizliği test kapsamına alındı; Android kabul planına 122 numaralı kontrol eklendi.
- Kod ve kabul planı GitHub'da güncellendi; CI sonucu henüz doğrulanmadı. Gerçek cihaz yaşam döngüsü testi bekliyor.


## Stage 460
- Android dosya seçici callback yaşam döngüsü için sözleşme testi eklendi: yeni seçici çağrısı önceki bekleyen callback'i null ile kapatır; seçici iptalinde null sonuç döner; Activity başlatma hatasında callback temizlenir ve yeni çağrı için durum bırakılmaz.
- Kabul planına 123 numaralı kontrol eklendi. Bu aşama test ve dokümantasyon güncellemesidir; Android kaynak kodu değiştirilmedi.
- CI ve fiziksel cihaz doğrulaması bu aşamada henüz doğrulanmış değildir. Ara APK/ZIP teslim edilmez.


## Stage 461 — Offline AI model integration decision and feasibility
- AI Technical Teacher offline model candidate updated for feasibility evaluation: Qwen3 1.7B LiteRT-LM INT4 artifact (`Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm`, approximate artifact size 932 MB, 4K context metadata). The model is not bundled or installed yet.
- Runtime candidate: LiteRT-LM Android integration; the model's documented artifact and runtime version requirements must be validated against the Android project, device memory, and build configuration before adoption.
- Integration is gated by a model lifecycle design (download/import, integrity check, storage and memory budget, loading/error states, cancellation, model removal), offline inference tests, Turkish/textile evaluation set, grounded retrieval and Formula Engine delegation.
- Model artifact references: LiteRT Community Qwen3-1.7B model card and Qwen project documentation. Community device measurements are not treated as TEXORA-AI verification.
- No model download, native runtime code, APK build, CI or physical-device inference was executed in this stage; integration remains pending.
- No interim ZIP/APK/file delivery.


## Stage 462 — AI offline model device eligibility screen design
- AI Teknik Öğretmen için cihaz uygunluğu/kurulum öncesi bilgilendirme ekranı tasarlandı: RAM, boş depolama, Android sürümü, 64-bit işlemci uyumluluğu ve isteğe bağlı GPU hızlandırma durumlarını açıklayan kontrol listesi.
- Tasarım eşikleri (henüz cihazda ölçülüp doğrulanmış gereksinimler değil): 6 GB RAM kontrollü uyumluluk adayı; 8 GB RAM rahat kullanım hedefi; Android 10+ ön değerlendirme; ARM64; model ve runtime için en az 3 GB boş alan, 5 GB önerilen alan. GPU hızlandırma opsiyonel; destek durumuna bağlı.
- Ekran kararları: “Uygun / sınırlı / uygun değil / kontrol edilemiyor” durumları, RAM ve depolama ölçümleri izin/Android API kısıtlarına bağlı gösterilir; ölçülemeyen değerler tahmin edilmez. Kullanıcıya modelin ~932 MB dosya boyutunun toplam RAM ihtiyacı olmadığı açıklanır.
- Model indirme başlamadan önce boyut, checksum doğrulaması, iptal, düşük depolama uyarısı ve model silme seçenekleri tasarım kapsamına alınır. Varsayılan otomatik indirme yok; kullanıcı onayı gerekir.
- Bu aşama UX/teknik tasarım ve kabul ölçütlerini kayda alır; ekran ve native ölçüm kodu henüz uygulanmadı. CI ve gerçek cihaz doğrulaması yapılmadı. Ara APK/ZIP teslim edilmez.


## Stage 463 — Offline AI runtime boundary scaffold
- `src/core/offline-ai-runtime.mjs` eklendi: Qwen3 1.7B INT4 model metadata'sı ve injected native adapter sınırı; model doğrulama, yükleme, generate, unload lifecycle/state ve prompt/output doğrulama taslağı.
- Adapter olmadan runtime UNAVAILABLE döner ve model yükleme/generation çağrılarını açık hata ile reddeder. Bu bir gerçek inference implementasyonu değildir.
- Runtime sözleşme testi eklendi: adapter yok durumu, adapter lifecycle ve prompt kontrolü senaryoları.
- LiteRT-LM Android native adapter, artifact indirme/kurulum, hash kontrolünün gerçek uygulaması ve cihaz inference henüz yok. Testlerin CI'da çalıştırılması ayrıca doğrulanmalı.
- Ara APK/ZIP teslim edilmez.


## Stage 464 — Android stable runtime component baseline
- LiteRT-LM Android Kotlin API resmi dokümantasyonuna göre entegrasyon bileşenleri ve sürüm uyumluluk kapıları belirlendi: Android Gradle bağımlılığı, Kotlin compiler uyumluluğu, GPU optional native-library manifest bildirimi, modelin APK dışı app-private dosya alanında saklanması, tek-thread engine/conversation sahipliği, background initialize, streaming, cancellation ve close-once yaşam döngüsü.
- Önerilen uygulama bileşenleri: ModelRepository (download/import + checksum + atomik dosya yerleşimi), DeviceEligibility, LiteRtLmEngineOwner (tek worker thread), TeacherConversation (stream + cancel), WebView bridge, lifecycle/error-state UI ve test adapter.
- Model runtime Gradle bağımlılığı ve Kotlin sürüm gereksinimleri mevcut Android build ayarlarıyla eşleştirilmeden source import eklenmeyecek. Dependency compatibility build gate olarak belirlendi.
- Resmi LiteRT-LM Android örnekleri doğrultusunda engine.initialize arka plan thread'inde; engine/conversation tek sahibi olan executor üzerinden; model dosyası APK/assets dışında. GPU optional native library deklarasyonları cihaz desteği kontrolüyle değerlendirilir.
- Stage 464 bileşen mimarisi ve bağımlılık kabul kapısı dokümantasyonudur; dependency eklenmedi, APK build/test/device inference yapılmadı. Ara APK/ZIP teslim edilmez.


## Stage 465 — Native cihaz tanılama köprüsü
- Android tarafında WebView için sınırlı tanılama arayüzü eklendi: SDK seviyesi, ABI/ARM64 bilgisi, toplam RAM, düşük RAM işareti ve uygulama alanı boş/toplam depolaması.
- AI öğretmen ekranında tanılama bilgileri gösterilir; sonuç uyumluluk garantisi olarak sunulmaz.
- Tanılama köprüsü yalnızca okuma bilgileri döndürür; model yükleme, dosya indirme veya inference yetkisi içermez.
- Kotlin kaynak değişikliği GitHub'a kaydedildi; Android derlemesi/cihaz testi bu ortamda doğrulanmadı.


## Stage 466 — ABI bağımsız uygulama ve AI ön uygunluk sınıflandırması
- Ana uygulama kullanılabilirliği offline AI ABI uygunluğundan ayrıştırıldı; ARM64 olmayan cihazlar uygulamanın temel modüllerinden dışlanmaz.
- `src/core/offline-ai-device.mjs` ön sınıflandırma katmanı: model adaylığı için ARM64, 6 GB RAM, 3 GB boş depolama ve Android low-memory bildirimi değerlendirilir; koşullar gerçek inference garantisi değildir.
- AI uygunluğu doğrulanmamış cihazlarda AI kapalı/aday değil olarak değerlendirilir, ancak Akademi, sözlük, teknik referans ve hesaplama modülleri devam eder.
- Sözleşme testleri eklendi; GitHub kaynak commitleri yapıldı. Test çalıştırma, APK build ve gerçek cihaz doğrulaması henüz yapılmadı.


## Stage 467 — Offline model repository ve bütünlük kontrolü
- `src/core/offline-ai-model-repository.mjs` adapter tabanlı model hazırlama sınırı eklendi: metadata doğrulama, boş alan kontrolü, indirme progress callback'i, iptal talebi, SHA-256 doğrulama ve doğrulama sonrası atomik kurulum.
- Güvenli dosya adı, SHA-256 formatı ve 1.5 GB üst dosya sınırı uygulanır. Model depolaması ve ağ erişimi adapter tarafından sağlanır; bu aşamada Android gerçek depolama/indirme adapter'ı bağlanmış değildir.
- Checksum başarısızlığı, alan yetersizliği ve metadata hataları atomik kurulumdan önce durdurulur. Sözleşme testleri eklendi; test çalıştırma/build/device doğrulaması yapılmadı.


## Stage 468 — Android özel depolamada offline model içe aktarma
- Android WebView köprüsüne kullanıcı başlatmalı Storage Access Framework dosya seçimi eklendi. Model, APK/assets yerine uygulamanın özel `filesDir/offline-models` alanına alınır.
- Dosya kopyalama ana UI iş parçacığı dışında yürütülür; 1,5 GB üst sınırı, kopyalama sırasında boş alan kontrolü, SHA-256 hesaplama ve eşleşme şartı uygulanır. Doğrulama başarısızsa geçici dosya silinir; doğrulama başarılıysa aynı dosya sisteminde geçici dosyadan hedefe yeniden adlandırma yapılır ve önceki model yedeklenerek korunur.
- AI Teknik Öğretmen ekranına SHA-256 alanı ve model içe aktarma kontrolü bağlandı. Kullanıcı yalnızca güvenilir model sağlayıcısından bağımsız olarak doğruladığı özeti girmelidir; henüz TEXORA-AI tarafından doğrulanmış resmi model hash'i veya model indirme kaynağı tanımlı değildir.
- Bu aşama model dosyasını yerel depolamaya alır; LiteRT-LM runtime, gerçek inference, indirme servisi, iptal/ilerleme UI'si ve dosya silme akışı henüz bağlanmadı.
- GitHub kaynak commitleri yapıldı; Kotlin derlemesi, otomatik test/CI, APK ve fiziksel Android cihaz doğrulaması bu aşamada çalıştırılmadı. Ara APK/ZIP teslim edilmez.


## Stage 469 — Model manifest güven zinciri ve kurulu model yönetimi
- `src/core/offline-ai-model-manifest.mjs` imzalı manifest doğrulama sınırı eklendi. Şema sürümü, imzalayıcı kimliği, güvenli dosya adı, SHA-256, boyut, sürüm, HTTPS kaynak adresi ve imza alanı doğrulanır; manifest yalnızca uygulama tarafından yapılandırılmış güvenilir imzalayıcı ve enjekte edilmiş imza doğrulayıcı başarılıysa güvenilir kabul edilir.
- TEXORA-AI sürümüne sabitlenmiş gerçek yayıncı açık anahtarı veya imzalı model manifesti henüz yoktur. Dolayısıyla model sağlayıcısı/indirilebilir artifact güvenilir olarak ilan edilmez; imza doğrulama fonksiyonu bağlanmadan manifest kabul edilmez.
- Android içe aktarma yerel bütünlük metadata kaydı oluşturur. Kurulu model durum denetimi dosya boyutu ve SHA-256 değerini yeniden hesaplar; yerel bütünlük kontrolünü yayıncı kimlik doğrulamasından ayrı gösterir.
- Kullanıcı onayıyla model ve yerel metadata kaydını kaldırma işlemi eklendi. Model değiştirme sırasında metadata yazımı başarısız olursa önceki modelin geri yüklenmesi için rollback akışı güçlendirildi.
- AI Teknik Öğretmen ekranına kurulu model durumunu yenileme ve modeli kaldırma kontrolleri bağlandı. Sözleşme testleri eklendi; test çalıştırma, Kotlin/Android derlemesi, APK ve fiziksel cihaz doğrulaması henüz yapılmadı.


## Stage 470 — LiteRT-LM Kotlin sürüm kapısı
- Resmî LiteRT-LM Android rehberinin güncel sürüm notları, 0.17.x ve 0.18.x Android paketlerinin Kotlin metadata 2.4.0 taşıdığını ve tüketici Kotlin derleyicisinin 2.3 veya daha yeni olmasını gerektirdiğini belirtiyor. Android minSdk gereksinimi 24.
- Mevcut TEXORA-AI Android yapılandırması Kotlin Android plugin 2.0.21 ve minSdk 24 kullanıyor. Bu nedenle LiteRT-LM 0.18.x entegrasyonu şu an BLOCKED olarak sınıflandırıldı; bağımlılık eklenmedi ve native API import edilmedi.
- src/core/offline-ai-runtime-compatibility.mjs eklendi: Kotlin sürümü, LiteRT-LM sürümü ve minSdk için açık build-gate değerlendirmesi. BUILD_CANDIDATE sonucu yalnızca asgari metadata/minSdk koşullarının karşılandığını belirtir; Gradle/AGP uyumluluğu veya gerçek cihaz desteği garantisi değildir.
- src/core/offline-ai-runtime.mjs uyumluluk sonucu BLOCKED olduğunda verilmiş olsa bile native adapter'ı devre dışı bırakır; model yükleme ve inference çağrılarını reddeder.
- LiteRT-LM bağımlılığına geçmeden önce Kotlin/AGP/Gradle wrapper sürümleri birlikte yükseltilmeli ve CI'da assembleDebug doğrulaması yapılmalıdır. Bu aşamada toolchain yükseltmesi yapılmadı; Gradle wrapper dosyası mevcut konumda bulunamadığı için sürüm zinciri eksik kabul edildi.
- Test sözleşmeleri eklendi; bu ortamda test komutları, Android derlemesi veya CI çalıştırılmadı. Gerçek cihaz inference yoktur. Ara APK/ZIP teslim edilmez.


## Stage 471 — Kotlin ve Android build zinciri eşleştirmesi
- Resmî Kotlin Gradle Plugin uyumluluk tablosuna göre Kotlin 2.3.10; Gradle 7.6.3–9.0.0 ve AGP 8.2.2–9.0.0 aralıklarını destekler. Android'in AGP tablosuna göre AGP 8.7 için gereken Gradle 8.9'dur.
- Android root build plugin sürümü Kotlin 2.0.21'den 2.3.10'a yükseltildi. AGP 8.7.3, CI Gradle 8.9, Java 17, compileSdk 35 ve minSdk 24 korundu. Gradle wrapper dosyası depoda bulunmadığından CI'daki sabit Gradle 8.9 kurulumu kaynak olarak kullanılıyor; eksik wrapper üretilmedi.
- LiteRT-LM build gate artık Kotlin, Gradle, AGP ve minSdk koşullarını birlikte kontrol eder. Mevcut eşleşme yalnızca BUILD_CANDIDATE'dir; gerçek bağımlılık çözümleme ve assembleDebug/assembleRelease CI sonucu gelmeden build başarılı kabul edilmez.
- Android wrapper sözleşme testine Kotlin/AGP/Gradle sürüm eşleşmesi kontrolü eklendi.
- Kaynak değişiklikleri GitHub'a kaydedildi. Bu çalışma oturumunda test komutu, Android derlemesi veya CI çalıştırılmadı; gerçek cihazda model yükleme/inference yapılmadı. Ara APK/ZIP teslim edilmez.


## Stage 472 — Android CI hata düzeltmeleri ve çevrimdışı varlık bütünlüğü
- Stage 471 son commit'inin GitHub Actions sonuçları incelendi: Android derlemesi Kotlin 2.3.10 ile artık hata olarak değerlendirilen eski `kotlinOptions.jvmTarget` DSL kullanımı nedeniyle durdu.
- Backend CI'da 209 testten 206'sı geçti; üç başarısızlık iki gerçek eksikliği ve bir test beklentisi uyuşmazlığını gösterdi: `offline-ai-device.mjs` service worker önbellek listesinde yoktu (iki ayrı test), dosya seçici sözleşme testi Kotlin catch bloğunda açık `return false` bekliyordu ancak Kotlin'in geçerli son-ifade biçimi kullanılmıştı.
- Stage 472 düzeltmesi: Kotlin JVM hedefi yeni `compilerOptions` DSL'ine taşındı; eksik offline AI cihaz modülü önbellek listesine eklendi ve değişen precache için cache sürümü v8'e yükseltildi; sözleşme testi Kotlin'in iki geçerli false dönüş biçimini kabul edecek şekilde düzeltildi.
- Bu kaynak güncellemeleri CI'a gönderildikten sonra yeni Actions sonuçları incelenecek. Bu kayıt tek başına derleme veya test başarısı değildir; LiteRT-LM dependency/API entegrasyonu hâlâ kapalıdır.


## Stage 473 — Android tanılama JSON serileştirme düzeltmesi
- Android CI #842, Kotlin 2.3.10 ile gerçek derleme aşamasına ulaştı ancak `MainActivity.kt:244` içindeki elle kaçışlanmış JSON metni Kotlin string sözdizimini bozduğu için debug ve release Kotlin derlemesi başarısız oldu.
- Tanılama köprüsü elle JSON metni birleştirmek yerine Android'in `org.json.JSONObject` sınıfıyla alanları tipli olarak oluşturup `toString()` ile serileştirecek şekilde düzeltildi. Bu, ABI metni ve boolean/sayısal alanlarda kaçış ve tırnak hatalarını ortadan kaldırır.
- Android wrapper sözleşme testine yedi tanılama alanının JSON nesnesine eklendiğini doğrulayan kontrol eklendi.
- Sonraki kapı: güncel backend CI ve Android assembleDebug/assembleRelease + APK içerik doğrulaması. Bu kaynak düzeltmesi henüz derleme başarısı olarak kabul edilmez; LiteRT-LM dependency/API entegrasyonu beklemede.


## Stage 474 — CI kabulü ve sürüm tutarlılığı
- Stage 473 son commit'i `2a684434f1eee8e20eab006648ee6834807c95b1` için TEXORA-AI CI #958 ve Android CI #846 başarıyla tamamlandı.
- Backend CI'da TypeScript derlemesi, backend testleri ve Textile Academy yerel ilerleme testleri başarılı.
- Android CI'da Java 17, Android SDK, Gradle 8.9, `assembleDebug` ve `assembleRelease` adımları başarılı; iki APK varyantının paket kimliği, SDK bilgileri ve service-worker varlıkları doğrulandı.
- Release APK, imzalama sırları sağlanmadığı durumda unsigned üretilir; bu, dağıtıma hazır imzalı nihai paket değildir. CI çıktısı fiziksel cihaz testi veya LiteRT-LM inference kanıtı değildir.
- Uygulama, Android Gradle ve CI APK denetimindeki sürüm `0.3.26-dev` olarak eşitlendi; Android versionCode 20 korundu. Sürüm eşitliği sözleşme testine bağlandı.
- Sonraki teknik kapı: LiteRT-LM gerçek bağımlılık/API entegrasyonu öncesi uyumlu artifact/sürüm doğrulaması; runtime ancak debug/release CI ve model imza/özgünlük koşulları sağlandığında ilerletilecek. Fiziksel cihazda Türkçe tekstil soruları, bellek kullanımı, CPU/GPU davranışı ve çevrimdışı inference henüz doğrulanmadı.
- Ara APK/ZIP teslim edilmez; nihai teslim yalnızca kararlı Android sürümü ve kabul testleri tamamlandığında yapılır.


## Stage 475 — LiteRT-LM Android artifact sabitleme
- Resmî LiteRT-LM Kotlin Android kılavuzu, Gradle için `com.google.ai.edge.litertlm:litertlm-android` Maven artifact'ini ve 0.17.0/0.17.1/0.18.0/0.18.1 sürümlerinin Kotlin metadata 2.4.0 taşıdığını; tüketen Kotlin kodu için Kotlin 2.3 veya üzeri gerektiğini belirtiyor. `latest.release` yerine tekrarlanabilir derleme için `0.18.1` sabitlendi. Kaynak: https://github.com/google-ai-edge/LiteRT-LM/blob/main/docs/api/kotlin/getting_started.md
- Android Kotlin plugin 2.3.10, AGP 8.7.3, Gradle 8.9 ve minSdk 24 mevcut toolchain olarak korundu. LiteRT-LM dependency eklendi; henüz `Engine`/`Conversation` çağrısı veya native inference adapter etkinleştirilmedi.
- İlk entegrasyon CPU-first olarak tutuluyor. GPU/NPU izinleri ve native library gereksinimleri cihaz/ABI kabul testleri yapılmadan açılmıyor.
- App version `0.3.27-dev`, Android versionCode 21 olarak yükseltildi. CI APK denetimi ve sözleşme testleri sürüm değerleriyle eşitlenecek.
- Bu aşama yalnızca artifact çözümleme/derleme kapısıdır. Gerçek modelin yayıncı imzası, güvenilir manifest anahtarı, modelin lisansı ve dosya hash'i doğrulanmadan model güvenilir kabul edilmez; fiziksel cihaz inference yoktur.
- Stage 474 düzeltmesinden sonra backend CI #965 başarılı oldu; Android CI #853 derleme aşamasında takip ediliyor. Stage 475 için yeni CI sonuçları ayrıca doğrulanacak.
- Ara APK/ZIP teslim edilmez.


## Stage 476 — Model yayıncı doğrulaması ve çevrimdışı güvenlik kapısı
- `src/core/offline-ai-runtime.mjs` artık native adapter kabulünde `verifyArtifact` fonksiyonunu zorunlu tutuyor. Fonksiyonun açıkça `true` döndürmediği durumda model yükleme yapılmıyor; yalnızca yerel SHA-256 eşleşmesi yayıncı kimliği doğrulaması yerine geçmiyor.
- Testler, doğrulayıcı sağlamayan adapter'ın ve `false` döndüren doğrulayıcının model yüklemesini engellediğini doğruluyor.
- Offline AI runtime, compatibility, manifest ve model repository modülleri service-worker precache listesine eklendi; cache v8'den v9'a yükseltildi. Testler cache migration ve modül varlığını kontrol ediyor.
- Uygulama sürümü `0.3.28-dev`, Android versionCode 22 olarak yükseltildi; workflow APK kontrolü ve sürüm sözleşmeleri güncellendi.
- Stage 475'in sabitlenmiş LiteRT-LM 0.18.1 artifact'i için dependency çözümleme ve Android debug/release CI sonucu bekleniyor. Kotlin Engine/Conversation API'si henüz bağlanmadı; publisher public key ve resmi imzalı manifest bulunmadığından inference bilinçli olarak kapalı.
- Yerel model dosyasının bütünlüğü ve yayıncı özgünlüğü iki ayrı güvenlik özelliğidir. Güvenilir imza doğrulaması kurulmadan model çalıştırılmayacak.
- Fiziksel Android cihaz testi, gerçek model yükleme ve Türkçe tekstil inference henüz yapılmadı. Ara APK/ZIP teslim edilmez.


## Stage 477 — LiteRT-LM CPU-first motor yaşam döngüsü
- `android/app/src/main/java/com/burteks/ai/OfflineAiEngine.kt` eklendi. Resmî LiteRT-LM Kotlin API'siyle `EngineConfig`, `Backend.CPU()`, `Engine.initialize()`, `createConversation()`, `sendMessage()` ve kaynak kapatma akışını kapsıyor.
- Motor başlatma/üretim işlemlerinin ana UI thread'i dışında çağrılması gerektiği sınıf sözleşmesinde belirtildi. Başlatma başarısız olursa kısmi Conversation/Engine kaynakları kapatılır; normal kapatmada Conversation ardından Engine kapatılır.
- Motor sınıfı henüz WebView köprüsüne bağlanmadı ve hiçbir model yüklenmiyor. Bu kasıtlıdır: yayıncı public key ve imzalı manifest doğrulama zinciri mevcut değil; `publisherAuthenticityVerified=false` olan model inference'a açılamaz.
- Android wrapper testine CPU-first API/lifecycle sözleşmesi eklendi. Gerçek Android derlemesi API uyumluluğunu ayrıca doğrulamalıdır.
- Uygulama sürümü `0.3.29-dev`, Android versionCode 23 olarak güncellendi.
- Stage 476'nın aynı kaynak tabanındaki Android CI #876, `assembleDebug`, `assembleRelease` ve APK içerik denetimlerini geçti; backend CI #991 de başarılıdır. Stage 477 yeni commit'inin CI sonuçları ayrıca bekleniyor.
- Fiziksel cihazda model yükleme, bellek/ısı/performans ölçümü ve Türkçe tekstil inference henüz yapılmadı. Ara APK/ZIP teslim edilmez.

- LiteRT-LM 0.18.1 API doğrulamasında `Conversation.sendMessage(String, maxOutputToken=...)` dönüşünün `Message` olduğu; metnin `Message.contents.toString()` üzerinden alınması gerektiği teyit edildi. Önceki `response.text` erişimi Android CI'da derleme hatası verdi ve düzeltildi.
- Yerel inference çıktısı 512 token ile sınırlandı; uzun/istenmeyen üretimlerin cihaz kaynaklarını sınırsız tüketmesi engellendi. Sözleşme testi bu sınırı ve gerçek Message içerik API'sini denetliyor.


## Stage 478 — Yayıncı imzası olmadan inference engeli
- `OfflineAiModelTrustGate.kt` eklendi. Model metadata içinde `publisherKeyId`, imzalı manifest payload'ı ve Base64 yayıncı imzası bulunmasını zorunlu kılıyor; model dosyasının adı, boyutu ve SHA-256 özeti imzalı payload ile eşleştiriliyor.
- Kriptografik doğrulama `PublisherSignatureVerifier` arayüzüne devredildi. Varsayılan doğrulayıcı `null`; bu durumda kontrol doğrudan `false` döndürüyor. Böylece uygulamaya gerçek yayıncı açık anahtarı sabitlenmeden model çalıştırılamıyor. Model paketinden gelen anahtar güvenilir kabul edilmiyor.
- `OfflineAiEngine.load()` artık Engine başlatılmadan önce bu trust gate'i zorunlu çalıştırıyor. Mevcut içe aktarma akışı imzalı manifest alanları üretmediğinden mevcut yerel modeller bilinçli olarak inference'a kapalı kalır.
- Uygulama sürümü `0.3.30-dev`, Android versionCode 24 olarak güncellendi. Android/Backend sürüm sözleşmeleri güncellendi.
- Stage 477 düzeltmesinden sonra backend CI #1004 başarılıdır. Android CI #892 ve ardından açılan Stage 477/478 doğrulama koşuları sonuçlanmadan derleme başarısı ilan edilmez.
- Henüz yayıncı anahtarı/gerçek imzalı manifest, WebView inference bağlantısı, fiziksel cihazda model çalıştırma ve Türkçe tekstil cevap kalitesi kabulü yoktur. Ara APK/ZIP teslim edilmez.

- GitHub Actions iş akışlarına aynı branch/workflow için `cancel-in-progress: true` eklendi. Hızlı ardışık kaynak commitleri eski Android derlemelerini yığmayacak; yalnızca en güncel commit'in doğrulaması kaynak tüketmeye devam edecek. Android ve backend sözleşme testleri bu CI davranışını kontrol ediyor.


## Stage 479 — LiteRT-LM Kotlin API doğruluğu
- Google AI Edge'in güncel Android/Kotlin API belgesi yeniden incelendi. `Conversation.sendMessage(contents)` çağrısı tek içerik parametresiyle kullanılıyor; `Message.text` nihai metin alanı. Önceki deneme kodundaki `sendMessage(prompt, maxOutputToken=...)` imzası resmî API örneğiyle uyuşmadığı için kaldırıldı.
- 512 token üretim sınırı artık `ConversationConfig(maxOutputToken = 512)` içine taşındı; Conversation oluşturulurken yapılandırılıyor.
- `OfflineAiEngine.kt` ve Android wrapper sözleşme testi güncellendi. Bu düzenleme API'nin belgelenmiş kullanımına hizalar; gerçek derleme sonucu CI tarafından ayrıca doğrulanmalıdır.
- Uygulama sürümü `0.3.31-dev`, Android versionCode 25. Web uygulaması, Gradle ve APK doğrulama adımları eşitlendi.
- Modelin yaklaşık 932 MB olması RAM ihtiyacını ifade etmez; gerçek cihaz RAM/ısı/yanıt hızı testi zorunludur. Model yayıncı imzası ve anahtar pinleme tamamlanmadığından inference hâlâ kapalıdır.


## Stage 480 — Tekstil teknik öğretmeni sistem talimatı
- `OfflineAiEngine` Conversation yapılandırmasına Türkçe teknik öğretmen sistem talimatı eklendi: iplik, dokuma, örme, boya-terbiye, kalite kavramları, makine prensipleri ve teknik hesaplar eğitim kapsamındadır.
- Hesaplamalarda formül/birim/varsayım/sonuç açıklaması, eksik veride soru sorma ve belirsiz teknik bilgiyi kesinmiş gibi sunmama davranışı tanımlandı.
- Proje kapsamına uygun olarak gerçek stok, sipariş, üretim, kalite, bakım veya personel kaydı oluşturma/değiştirme ve makine kontrolü yasaklandı; bu konular yalnızca eğitim ve varsayımsal simülasyon olarak ele alınır.
- Qwen3 düşünme tokenları `ThinkingConfig(enableThinking=false, thinkingTokenBudget=0)` ile kapatıldı. Yanıt sınırı `ConversationConfig(maxOutputToken=512)` olarak kaldı; bu cihaz kaynaklarını ve yanıt boyutunu sınırlandırmaya yardımcı olur.
- Uygulama sürümü `0.3.32-dev`, Android versionCode 26. Android wrapper testine sistem talimatı, kapsam kısıtları ve düşünme ayarı sözleşmeleri eklendi.
- Model yayıncı imzası doğrulanmadığı için engine halen herhangi bir modelle çalıştırılmıyor ve WebView'e bağlı değil.


## Stage 481 — Native offline AI cihaz ön koşulu
- `OfflineAiDeviceEligibility.kt` eklendi. Model açılmadan önce native Android tarafında ARM64, en az 6 GB toplam RAM, en az 3 GB uygulama depolama boşluğu ve Android low-memory durumunun kapalı olması denetleniyor.
- Bu koşullar sağlanmazsa yalnızca isteğe bağlı AI model yüklemesi reddedilir; TEXORA-AI'nin eğitim, teknik referans ve hesaplama modülleri kullanılabilir kalır.
- Denetim bir performans garantisi değildir. Uygun cihaz sınıfı, gerçek model yükleme/yanıt testiyle ayrıca doğrulanmalıdır.
- `OfflineAiEngine.load()` imzalı yayıncı manifesti kontrolünden önce native cihaz ön koşulunu da uygular. Test sözleşmesi mimari, RAM, depolama ve low-memory kontrollerini doğrular.
- Uygulama sürümü `0.3.33-dev`, Android versionCode 27. Yayıncı anahtarı hâlâ yapılandırılmadığından model çalıştırma kapalıdır.


## Stage 482 — Uygulama sürümüne sabitlenmiş yayıncı anahtarı
- Android Gradle yapılandırması `BURTEKS_MODEL_PUBLISHER_KEY_ID` ve `BURTEKS_MODEL_PUBLISHER_PUBLIC_KEY_DER_BASE64` değerlerini alabiliyor. İki değer birlikte tanımlanmalı; tek başına bir değer verilirse build durur. Public key yalnızca uygulama BuildConfig içine gömülür; private signing key kesinlikle uygulamaya veya depoya konmaz.
- `PinnedEcdsaPublisherSignatureVerifier.kt` eklendi: key ID eşleşmesini, X.509 DER EC public key biçimini, P-256 eğrisini ve `SHA256withECDSA` imzasını doğrular. Hatalı/eksik yapılandırma false döndürür.
- `OfflineAiModelTrustGate.fromPinnedPublisherConfig()` doğrulayıcıyı release konfigürasyonundan üretir. Varsayılan CI'da anahtar değerleri boş olduğundan gate fail-closed kalır; henüz gerçek yayıncı anahtarı veya imzalı manifest yoktur.
- Android wrapper sözleşme testleri BuildConfig alanları, kısmi yapılandırma engeli, ECDSA algoritması ve P-256 kısıtını denetler.
- Uygulama sürümü `0.3.34-dev`, Android versionCode 28. Public key konfigürasyonu yapılmadan model inference kesinlikle etkinleştirilmez.


## Stage 483 — İmzalı manifest ile iki aşamalı model içe aktarma
- Android model içe aktarma artık iki ayrı SAF seçimi yapar: önce model dosyası kopyalanıp SHA-256 doğrulanır; ardından 64 KB ile sınırlı yayıncı imzalı JSON manifest seçilir.
- Manifest şeması `schemaVersion=1`, `signatureAlgorithm=SHA256withECDSA`, `publisherKeyId`, `signedManifestPayload` ve `publisherSignatureBase64` alanlarını ister. İmzalı payload içindeki `signerId`, sabitlenmiş key ID ile; model dosya adı, SHA-256, byte boyutu, sürüm ve HTTPS kaynak adresi ile eşleşmelidir.
- Pinned public key yapılandırması yoksa veya imza doğrulanmazsa model hedef konuma taşınmaz. Doğrulama başarılıysa model ve metadata aynı uygulama klasöründe yedekleme/geri alma korumalı yerleşir.
- Kurulu model durumu artık yalnızca yerel SHA-256 kontrolü yapmaz; yayıncı imzasını da uygulamaya gömülü anahtarla yeniden doğrular. `publisherAuthenticityVerified` değeri eski metadata bayrağından değil, güncel kriptografik kontrolden hesaplanır.
- Ekran iki dosyalı akışı açıklar; service worker cache v10'a çıkarıldı. Test sözleşmeleri manifest seçimini, şema, imza, hash, rollback ve durum doğrulamasını denetler.
- Uygulama sürümü `0.3.35-dev`, Android versionCode 29. Gerçek yayıncı key ID/public key ve imzalı model manifesti henüz tanımlı değildir; dolayısıyla normal CI'da içe aktarma imza aşamasında fail-closed davranır ve inference etkinleşmez.


## Stage 484 — Model manifest imzalama aracı
- `scripts/create-model-manifest.mjs` eklendi. Model dosyasını belleğe bütünüyle almadan stream üzerinden SHA-256 hesaplar; 1,5 GB boyut sınırını, güvenli dosya adını, HTTPS kaynak adresini ve NIST P-256 EC private key biçimini denetler.
- Araç, Android'in beklediği üst seviye manifest ile ortak JS doğrulayıcısının beklediği `signerId/filename/sha256/bytes/version/sourceUrl/signature` alanlarını birlikte üretir. `signedManifestPayload` byte düzeyinde imzalanır; Android `SHA256withECDSA` doğrulaması ve JS doğrulayıcı aynı payload üzerinde çalışır.
- Private key yalnızca `BURTEKS_MODEL_SIGNING_PRIVATE_KEY_PEM` süreç ortamından alınır; hiçbir kaynak dosyaya veya manifest çıktısına yazılmaz. Manifest dosyası `wx` ile oluşturulur, var olan dosyanın üzerine yazılmaz.
- `offline-ai-manifest-signing.test.mjs` geçici P-256 anahtar çiftiyle imza doğrulaması yapar ve aynı manifesti ortak JS doğrulayıcıdan geçirir; RSA ve HTTP kaynağı reddini denetler.
- `docs/MODEL_MANIFEST_SCHEMA.md` manifest şemasını, anahtar saklama sınırlarını ve Android içe aktarma sırasını açıklar.
- Uygulama sürümü `0.3.36-dev`, Android versionCode 30. Gerçek model kaynağı, yayıncı key pair ve imzalı model paketi henüz üretime alınmadı; fiziksel cihaz testi de yapılmadı.


## Stage 485 — Release imzalama CI hazırlığı
- Android CI iş akışı, release keystore Base64 secret'ını runner geçici klasörüne çözüp Gradle'a dosya yolunu aktarıyor. Keystore içeriği loglanmıyor; Gradle yalnızca mevcut dört release değişkeninin tamamı varsa imzalama yapılandırmasını etkinleştiriyor.
- GitHub Actions job ortamına `BURTEKS_RELEASE_STORE_PASSWORD`, `BURTEKS_RELEASE_KEY_ALIAS`, `BURTEKS_RELEASE_KEY_PASSWORD` secrets ve `BURTEKS_MODEL_PUBLISHER_KEY_ID`, `BURTEKS_MODEL_PUBLISHER_PUBLIC_KEY_DER_BASE64` repository variables bağlandı.
- Release APK imzalı çıkarsa `apksigner verify --verbose` ile imza doğrulaması yapılıyor. Gerekli release secrets yoksa CI unsigned APK'yı açıkça işaretliyor; kısmi credential yapılandırması build'i durduruyor.
- Backend sözleşme testi keystore secret, publisher public key variables, geçici dosya aktarımı ve apksigner adımını kontrol ediyor.
- Uygulama sürümü `0.3.37-dev`, Android versionCode 31. Gerçek release keystore veya publisher key henüz GitHub'a eklenmedi; bu nedenle nihai dağıtım APK'sı henüz üretilemez.


## Stage 486 — Güvenlik kapılı çevrimdışı AI öğretmen arayüzü
- AI Teknik Öğretmen ekranına model yükleme/kapatma, soru girişi, çevrimdışı yanıt ve durum alanları eklendi. Model yükleme düğmesi yayıncı imzası doğrulanmadan etkinleşmez; prompt ve yanıt üretimi yalnızca model yüklü ve imza durumu doğrulanmışken açılır.
- `AndroidOfflineModelBridge` artık `loadModel`, `generate`, `unloadModel` ve runtime status çağrılarını destekler. Tüm LiteRT-LM işlemleri tek bir native arka plan executor'ında sıralanır; UI thread bloklanmaz.
- Native `OfflineAiEngine.load()` cihaz ön koşulu, yerel dosya hash'i ve uygulamaya sabitlenmiş P-256 yayıncı imzasını tekrar denetler. JS düğme kilidi tek güvenlik katmanı değildir; native engine de doğrulamayı zorunlu tutar.
- Model içe aktarma veya silme öncesi açık engine kapatılır. Activity kapanırken engine kaynakları arka plan executor'ında serbest bırakılır.
- Model yanıtı DOM'a yalnızca `textContent` ile yazılır; model çıktısı HTML olarak çalıştırılmaz. Üretim, yükleme ve kapatma işlemlerinde UI tekrar tıklama durumları kilitlenir.
- Service worker cache v12'ye çıkarıldı; UI ve native bridge sözleşme testleri eklendi.
- Uygulama sürümü `0.3.38-dev`, Android versionCode 32. Gerçek publisher key henüz tanımlı olmadığından normal CI ve kurulumlarda model yükleme düğmesi kapalı kalır. Fiziksel cihaz inference testi yapılmış değildir.


## Stage 487 — Kanıta dayalı çevrimdışı model yanıtı
- Çevrimdışı AI soru alanı, teknik öğretmen çekirdeğinin 120 karakterlik sorgu sınırıyla eşitlendi.
- Model çağrısından önce yerel bilgi deposundan yalnızca REVIEWED ve geçerlilik tarihi uygun teknik iddialar alınır. `buildGroundedTeacherRequest()` INSUFFICIENT_VERIFIED_EVIDENCE döndürürse model çağrısı hiç yapılmaz.
- Model prompt'u doğrulanmış kanıtları, izin verilen claim/source kimliklerini ve JSON yanıt şemasını taşır. Yanıt `validateGroundedTeacherAnswer()` ile parse edilir; bilinmeyen/eksik/tekrarlı atıflar veya geçersiz JSON reddedilir.
- Native sistem talimatı da yalnızca sağlanan incelenmiş kanıtları kullanmayı, kaynak uydurmamayı ve kanıt yetersizse yanıt üretmemeyi zorunlu kılar.
- Bu tasarım genel model bilgisini kaynaklı teknik gerçek gibi göstermemek için AI üretimini kanıt tabanına bağlar. Eğitim açıklaması ve kaynak atıfları kullanıcıya ayrı ayrı gösterilir.
- Service worker cache v13. Uygulama sürümü `0.3.39-dev`, Android versionCode 33. Gerçek cihaz testi ve publisher key konfigürasyonu hâlâ beklenmektedir.


## Stage 488 — SHA-256 girişini otomatikleştirme
- Model içe aktarma ekranından elle SHA-256 girme alanı kaldırıldı. Kullanıcı yalnızca model dosyasını ve imzalı JSON manifesti seçer.
- Android uygulaması model dosyasını geçici alana kopyalarken SHA-256 ve byte boyutunu kendisi hesaplar. Bu değerler imzalı manifest payload'ıyla karşılaştırılır; manifest doğrulaması olmadan dosya hedef konuma yerleştirilmez.
- Import oturumu için ayrı `modelImportInProgress` kilidi eklendi; model seçimi, manifest seçimi, iptal, hata ve Activity kapanışında durum temizlenir.
- Kullanıcı kaynak hash'ini elle kopyalamak zorunda kalmadığı için yanlış hash kaynaklı hatalar azaltıldı; güven kökü hâlâ uygulamaya sabitlenmiş yayıncı imzasıdır.
- Service worker cache v14. Android ve app-shell sözleşme testleri manuel hash alanının bulunmadığını ve hash'in yerel hesaplandığını kontrol eder.
- Uygulama sürümü `0.3.40-dev`, Android versionCode 34. Gerçek publisher key/manifest ve fiziksel cihaz kabulü henüz tamamlanmadı.


## Stage 489 — Android bellek baskısında model kaynaklarını kapatma
- `MainActivity.onTrimMemory()` kritik Android bellek baskısında, `onLowMemory()` ise sistem düşük bellek bildirimi verdiğinde çevrimdışı AI engine'ini tek arka plan executor'ında kapatır.
- Conversation ve Engine kaynakları `OfflineAiEngine.unload()` üzerinden serbest bırakılır; UI'ya `unloaded` runtime olayı gönderilir ve soru/yanıt kontrolleri kapanır.
- Activity teardown sırasında executor kapanmışsa bellek temizleme callback'i uygulamayı çökertmez.
- Bu koruma yalnızca isteğe bağlı AI modelini etkiler; TEXORA-AI'nin temel eğitim, teknik referans ve hesaplama modüllerini kapatmaz.
- Android wrapper testine bellek callback'i ve engine kapatma sözleşmesi eklendi.
- Uygulama sürümü `0.3.41-dev`, Android versionCode 35. Fiziksel cihazda bellek baskısı ve model unload davranışı ayrıca test edilmelidir.


## Stage 490 — Doğrulanmış kaynakların okunabilir gösterimi
- Offline AI yanıtı `validateGroundedTeacherAnswer()` doğrulamasından geçtikten sonra atıf kimlikleri yalnızca ham ID olarak değil, eşleşen teknik iddia metni veya kaynak başlığı/yayıncı/sürüm/kaynak adresiyle gösterilir.
- Kaynak kimliği yerel bağlamda bulunamazsa modelin uydurduğu açıklama gösterilmez; yalnızca doğrulanmış kimlik bırakılır. Model çıktısı hâlâ `textContent` ile yazılır.
- Service worker cache v15'e çıkarıldı; app-shell testi kaynak başlığı/yayıncı/URL gösterimini kontrol eder.
- Uygulama sürümü `0.3.42-dev`, Android versionCode 36. Kaynaklı yanıt kalitesi ve model performansı fiziksel cihazda ayrıca test edilmelidir.


## Stage 491 — Native kanıtlı istek doğrulaması
- WebView tarafındaki kanıt arama ve atıf kontrolü tek başına yeterli güvenlik sınırı değildi; native bridge doğrudan çağrıldığında serbest metin prompt'u LiteRT-LM'e ulaşabilirdi.
- `GroundedTeacherRequestValidator.kt` eklendi. Native motor artık yalnızca `GROUNDED_GENERATION` / `GROUNDED_TEACHER_REQUEST` kapsamlı, 7.600 karakterle sınırlı, JSON şeması geçerli ve kaynak/iddia kimlikleri `allowedIds` listesiyle birebir eşleşen kanıtlı istekleri kabul eder.
- Sorgu uzunluğu, tarih biçimi, kanıt adedi, kaynak listeleri, kaynak kimlikleri, HTTPS adresleri ve atıf politikası native tarafta tekrar denetlenir. Boş, serbest biçimli, eksik veya yapısal olarak bozuk prompt reddedilir.
- `OfflineAiEngine.generate()` bu doğrulamayı zorunlu kılar; MainActivity native bridge de istek sınırını 7.600 karakterle eşitler. Böylece yalnızca WebView düğmelerinin kapalı olması güvenlik şartı olmaktan çıkar.
- Android wrapper sözleşme testleri yeni native doğrulama kapısını kontrol eder. Sürüm `0.3.43-dev`, Android versionCode 37.
- Bu katman JSON yapısını ve atıf kimliklerini doğrular; teknik yanıtın anlamsal doğruluğu yine kaynak uzmanı incelemesi ve gerçek cihaz kabul testleri gerektirir. Gerçek publisher key/model paketi, release imza sırları ve fiziksel cihaz testi hâlâ bekleyen kapılardır. Ara APK/ZIP teslim edilmez.


## Stage 492 — Native öğretmen isteklerinin birim testi
- `GroundedTeacherRequestValidator` JVM üzerinde test edilebilir hâle getirildi; kaynak adresi doğrulaması Android Uri yerine `java.net.URI` kullanır.
- Android modülüne JUnit 4.13.2 ve test ortamı için org.json 20240303 bağımlılıkları eklendi.
- `GroundedTeacherRequestValidatorTest.kt` geçerli kaynaklı isteği kabul etme; serbest prompt, eşleşmeyen atıf kimlikleri, HTTP kaynak adresi, kaynak içermeyen kanıt ve 7.600 karakter sınırı ihlallerini reddetme senaryolarını kapsar.
- Android CI artık `testDebugUnitTest` adımını debug/release APK derlemesinden önce çalıştırır. Backend sözleşme testi bu test adımını ve temel senaryoları denetler.
- Sürüm `0.3.44-dev`, Android versionCode 38. Stage 492 CI sonucu gelmeden native unit testleri veya APK derlemesi başarılı sayılmaz.
- Gerçek model/yayıncı anahtarı, imzalı model paketi, release imza sırları, fiziksel cihazda inference ve Türkçe tekstil cevap kalitesi hâlâ nihai kabul kapılarıdır. Ara APK/ZIP teslim edilmez.


## Stage 491–493 — Native kanıt isteği doğrulaması
- WebView'den native AI motoruna giden istek artık serbest metin değildir. `GroundedTeacherRequestValidator` yalnızca `GROUNDED_GENERATION` / `GROUNDED_TEACHER_REQUEST` kapsamındaki JSON öğretmen isteğini kabul eder.
- İstek 7.600 karakter, sorgu 120 karakter, kanıt 32 kayıt, kaynak başına 8 kayıt ve izin verilen atıf kimliği 128 adetle sınırlıdır. Atıf kimlikleri, kanıt kayıtlarındaki iddia/kaynak kimlikleriyle birebir aynı küme olmalıdır.
- Kaynak URL'leri HTTPS, host içeren ve kullanıcı bilgisi taşımayan URI olmalıdır. Serbest prompt, eksik kaynak, boş atıf, fazla kaynak ve izin verilmeyen ID native tarafta reddedilir.
- Validator Android bağımlılığı olmayan `java.net.URI` kullanacak şekilde ayrıldı; gerçek JVM unit testleri `testDebugUnitTest` göreviyle Android CI'a eklendi. JUnit ve JSON test bağımlılıkları eklendi.
- Unit testler geçerli kanıt isteğini kabul eder; serbest prompt, eşleşmeyen/tekrarlanan ID, HTTP/kullanıcı bilgili URL, kaynak eksikliği, fazla kaynak ve limit aşımını reddeder.
- Uygulama sürümü `0.3.45-dev`, Android versionCode 39. Bu doğrulama payload biçimini ve atıf kimliklerini kontrol eder; modelin içerik doğruluğu için kaynaklı yanıt denetimi ve insan incelemesi gerekliliğini ortadan kaldırmaz.


## Stage 493 — Başlangıç tekstil verisi ve yerel inceleme akışı
- İlk kurulumda 10 kaynak kaydı ve 26 tekstil sözlüğü tanımı yerel teknik bilgi deposuna otomatik başlangıç taslağı olarak yüklenir. Mevcut kullanıcının kayıtları üzerine otomatik birleştirme yapılmaz; boşaltma ve yedek geri yükleme davranışı korunur.
- Başlangıç iddialarının tamamı `UNVERIFIED` ve düşük güven düzeyindedir. Bu kayıtlar AI öğretmen kanıtı olarak kullanılmaz; yalnızca kaynak ve iddia listesinde görünür.
- Kaynak adresleri bilgi ekranında gösterilir. Kullanıcı, kaynağı gerçekten karşılaştırdıktan sonra inceleyen adı, tarih ve açık onay kutusuyla yerel inceleme kaydı oluşturabilir; bu kayıt bağımsız uzman sertifikası değildir.
- İncelenmiş kayıt için inceleyen/tarih bilgisi görünür; hatalı işaretleme `İncelemeyi geri al` eylemiyle yeniden `UNVERIFIED` yapılabilir. Yedekten içe aktarılan inceleme bilgileri yine güvenlik için sıfırlanır.
- İlk kurulum seed'i yalnızca uygulama tarafından etkinleştirilir. Testler ve boş depo kullanan entegrasyonlar için varsayılan store davranışı seed kapalıdır. Kullanıcı tüm kayıtları temizlediğinde boş depo korunur ve seed tekrar yüklenmez.
- Sürüm `0.3.48-dev`, Android versionCode 42 ile ilk kurulum veri paketi, yerel inceleme formu, kaynak URL görünümü ve geri alma eylemi birlikte sürümlendi.


## Stage 494 — Öğretmen isteğinde gerçek takvim tarihi kontrolü
- Native `GroundedTeacherRequestValidator` artık `asOf` alanını yalnızca biçimsel regex ile değil, `SimpleDateFormat` lenient=false ve UTC kullanarak gerçek takvim tarihi olarak doğrular.
- 2026-02-30 gibi imkânsız tarihler reddedilir; 2024-02-29 gibi geçerli artık gün kabul edilir. Bu kontrol Android framework'e bağlı değildir ve JVM unit testlerinde çalışır.
- Android unit testlerine imkânsız tarih reddi ve geçerli artık gün kabulü eklendi.
- Uygulama sürümü `0.3.46-dev`, Android versionCode 40. Stage 493 native request validator JVM testleri Android CI'da `testDebugUnitTest` ile çalıştırılacak.


## Stage 495 — Kanıt metinlerinde talimat enjeksiyonu sınırı
- Offline AI sistem talimatı, kullanıcı sorgusu ve kaynak kanıt metinlerini güvenilmeyen veri olarak tanımlar. Bu alanların içindeki rol değiştirme veya sistem talimatını yok sayma yönlendirmeleri izlenmemelidir.
- Kaynak içerikleri teknik veri olarak yorumlanır; sistem rolü ve proje kapsamı kullanıcı/kanıt metinleriyle değiştirilemez.
- Native request validator geçerli kaynak/atıf şemasını zorunlu kılmaya devam eder; model yanıtı JS tarafında doğrulanmış claim/source ID'leriyle kontrol edilir.
- Uygulama sürümü `0.3.47-dev`, Android versionCode 41. Model davranışı yalnızca sistem talimatıyla garanti edilemez; gerçek model değerlendirme testleri ve insan incelemesi gereklidir.


## Stage 496 — Kaynak kapsamı ve erişim notlarının korunması
- Teknik kaynak doğrulayıcısı `scopeNote` ve `accessNote` alanlarını artık saklar; ilk kurulum seed'i ve yerel bilgi deposu bu notları kaybetmez.
- Kaynaklı öğretmen bağlamına kaynak kapsamı ve erişim kısıtları eklenir. Model, kaynak başlığını tek başına tam standart metni veya tüm test koşulları varmış gibi sunmamalıdır.
- ISO 105-X12:2016 resmi ISO sayfasında 2026-07 sistematik inceleme ve geri çekme önerisi aşamasında göründüğü için kaynak notuna güncel normatif statünün yeniden doğrulanması uyarısı eklendi. Diğer kaynakların başlık/URL eşleşmeleri de resmi yayıncı sayfalarına göre kontrol edildi.
- UI kaynak listesi kapsam ve erişim notlarını gösterir; kullanıcı bir iddiayı incelemeden önce kaynağın kapsamını ve tam metin erişimini görebilir.
- Service worker cache v16; sürüm `0.3.49-dev`, Android versionCode 43. Kaynak kayıtları ve 26 başlangıç tanımı hâlâ UNVERIFIED taslaktır; otomatik olarak AI kanıtı yapılmaz.
- Gerçek uzman incelemesi, model/publisher anahtarlarının release konfigürasyonu ve fiziksel cihaz kabul testleri tamamlanmadan uygulama nihai sürüm sayılmaz.


## Stage 496 — İmzalı model güven kapısının JVM test edilebilirliği
- `OfflineAiModelTrustGate` artık Android `Base64` ve `Uri` sınıflarına bağlı değildir; imza doğrulayıcı arayüzü Base64 metnini alır ve kaynak URL'si `java.net.URI` ile kontrol edilir.
- Android'e özel Base64 çözme işlemi yalnızca `PinnedEcdsaPublisherSignatureVerifier` içinde kalır. Böylece dosya boyutu, SHA-256, imzalı payload şeması, key ID, HTTPS URL ve imza sonucu gerçek JVM unit testleriyle çalıştırılabilir.
- `OfflineAiModelTrustGateTest.kt` geçerli P-256 imzasını kabul eder; model byte değişikliği, yanlış dosya adı, eksik doğrulayıcı, HTTP kaynak, URL kullanıcı bilgisi, key ID uyuşmazlığı ve imza değişikliğini reddeder.
- Uygulama sürümü `0.3.49-dev`, Android versionCode 43. Testler Android CI `testDebugUnitTest` aşamasında çalıştırılmalıdır; bu JVM testi fiziksel cihaz inference kabulü yerine geçmez.


## Stage 497 — P-256 imza doğrulama çekirdeği
- `EcdsaP256SignatureVerifier.kt` eklendi. Key ID eşleşmesini, X.509 DER public key'i, P-256 eğri boyutunu ve `SHA256withECDSA` imzasını Android framework'ünden bağımsız doğrular.
- `PinnedEcdsaPublisherSignatureVerifier` yalnızca Android Base64 çözme ve BuildConfig'ten pinlenmiş public key'i çekme adaptörü olarak kaldı; kriptografik doğrulama saf JVM çekirdeğine devredildi.
- JVM unit testleri geçerli P-256 imzasını kabul eder; yanlış key ID, imza değiştirme, P-384 eğrisi ve bozuk public key verisini reddeder.
- Uygulama sürümü `0.3.50-dev`, Android versionCode 44. Pinned release key henüz yapılandırılmadığından üretim model doğrulaması kapalıdır.


## Stage 498 — P-256 imza ve payload değiştirme testleri
- P-256 çekirdeğinin JVM testlerine imzalanmış payload değişikliği ve farklı P-256 anahtarından gelen imza reddi eklendi.
- Test seti artık geçerli imza, yanlış key ID, farklı payload, farklı anahtar, imza byte değişikliği, P-384 eğrisi ve bozuk public key senaryolarını kapsıyor.
- Uygulama sürümü `0.3.51-dev`, Android versionCode 45. Bu testler imza doğrulama algoritmasının davranışını doğrular; gerçek publisher key'in güvenli yönetimi ve gerçek model manifesti ayrıca gereklidir.


## Stage 499 — Pinlenmiş public key belleğinin korunması
- `EcdsaP256SignatureVerifier` kurucuya verilen DER public key byte dizisini `copyOf()` ile kendi içine alır. Dışarıdan aynı byte dizisinin sonradan değiştirilmesi doğrulayıcının güven kökünü değiştiremez.
- JVM testlerine doğrulayıcı oluşturulduktan sonra kaynak byte dizisinin değiştirilmesi ve doğrulamanın hâlâ orijinal public key ile yapılması senaryosu eklendi.
- Android wrapper sözleşme testi defensive copy davranışını kontrol eder.
- Uygulama sürümü `0.3.52-dev`, Android versionCode 46. Bu koruma bellekteki key byte dizisini değişmez kılar; uygulama paketinin kendisinin değiştirilmesine karşı imza/dağıtım güvenliği ayrıca gerekir.

## Stage 503 — Offline model manifest boyut sınırları ve bütünlük kontrolü
- Native model trust gate, metadata dosyasını 64 KiB; imzalı payload'ı 8 KiB; Base64 imzayı 1 KiB ile sınırlar ve model dosyası için 1,5 GB üst sınırı uygular.
- İmza kontrolü sırasında model boyutunun değişmediğini tekrar kontrol ederek eşzamanlı değişiklik riskini azaltır. Trust gate fail-closed kalır.
- Bu kaynak değişikliği GitHub main üzerinde commit edildi; CI ve Android unit test sonucu henüz doğrulanmadı.
- Sürüm `0.3.53-dev`, Android versionCode 47. Ara APK/ZIP teslim edilmez.


## Stage 504 — Trust gate sınır testleri ve sürüm sözleşmesi eşitlemesi
- Metadata dosyası 64 KiB sınırını aşınca reddedilmesi ve imzalı payload'ın 8 KiB sınırını aşınca reddedilmesi için JVM unit testleri eklendi.
- Uygulama sürümü src/app, Gradle, Android contract test ve CI APK kimliği ile eşitlendi: `0.3.54-dev`, versionCode 48.
- Bu commit grubunun GitHub Actions sonucu henüz doğrulanmadı; test/derleme başarısı ilan edilmez.
- Ara APK/ZIP teslim edilmez.


## Stage 505 — Metadata akış okuma sınırı ve APK sürüm eşitlemesi
- Offline model manifest metadata'sı artık yalnızca dosya uzunluğu ön kontrolüyle değil, akış okunurken de 64 KiB üst sınırıyla korunur; sınır aşımında fail-closed davranış sürer.
- APK sürüm kimliği app config, Gradle, Android contract testi ve CI badging kontrolünde `0.3.55-dev`, versionCode 49 olarak eşitlendi.
- GitHub Actions sonucu henüz doğrulanmadı; test veya APK derlemesi başarılı ilan edilmez.
- Ara APK/ZIP teslim edilmez.


## Stage 506 — Manifest snapshot integrity
- Native trust gate imza doğrulaması sırasında metadata'nın doğrulanan snapshot'tan değişmediğini, doğrulayıcı çağrısından sonra yeniden bounded-read ile kontrol eder. Değişiklik veya sınır aşımı fail-closed reddedilir.
- Uygulama sürümü `0.3.56-dev`, Android versionCode 50 tüm APK kimlik kontrol noktalarında eşitlendi.
- CI test/derleme sonucu henüz doğrulanmadı; fiziksel cihaz kabulü ve gerçek publisher/model paketi halen bekleyen işlerdir.


## Stage 507 — Manifest yarış koşulu test kapsamı
- Trust gate JVM test fixture'ına imza doğrulama sırasında metadata dosyasını değiştiren test senaryosu eklendi; snapshot değişikliği reddedilmelidir.
- Uygulama sürümü `0.3.57-dev`, Android versionCode 51.
- CI ve fiziksel cihaz testleri henüz doğrulanmadı.


## Stage 508 — Hash okumasında byte snapshot doğrulaması ve test dosyası düzeltmesi
- Model SHA-256 akışında okunan byte sayısı artık sayılır; başlangıç snapshot'ını veya üst sınırı aşarsa işlem fail-closed reddedilir.
- Hash tamamlandığında okunan byte miktarı başlangıç dosya uzunluğu ve imzalı manifest byte değeriyle eşleşmelidir.
- Stage 507 metadata yarış testi Kotlin test sınıfının içine taşındı; önceki dosya kapanış konumu nedeniyle test derleme engeli riski giderildi.
- Sürüm: 0.3.58-dev, Android versionCode 52. CI sonucu henüz doğrulanmamıştır.


## Stage 509 — Formula Engine sonlu çıktı koruması
- Ortak Formula Engine, hesaplanan sayısal sonuçlarda NaN/Infinity değerlerini kontrol eder ve sonlu olmayan sonuçları hata olarak reddeder.
- API entegrasyon testine uç değer kaynaklı aritmetik taşma reddi senaryosu eklendi.
- Sürüm: 0.3.59-dev, Android versionCode 53. CI doğrulaması bekleniyor.


## Stage 510 — Sürüm sözleşmesi ve durum belgesi senkronizasyonu
- Android Gradle, uygulama yapılandırması, CI APK kimliği ve wrapper sözleşme testleri v0.3.60-dev / versionCode 54 ile eşitlendi.
- Proje durum belgesinin üst özeti güncel aşamaya taşındı; geçmiş aşamalar korunmuştur.
- CI ve fiziksel Android cihaz doğrulaması beklenmektedir.


## Stage 511 — Sayısal uç değer API regresyonları
- İplik numarası ve teorik iplik uzunluğu API hesaplarında aşırı uç girişlerden sonlu olmayan sonuç oluşması senaryoları entegrasyon testine eklendi; API'nin 400 reddi doğrulanacak.
- Sürüm 0.3.61-dev, Android versionCode 55.
- CI ve fiziksel Android cihaz doğrulaması beklenmektedir.


## Stage 512 — Textile Academy kalite testleri modülü
- Tekstil kalite testlerine giriş ve standart/rapor izlenebilirliği için iki dersli eğitim kursu eklendi.
- Numune, yöntem, koşullar, sonuç ve uygunluk kararlarının kavramsal ayrımı anlatıldı; operasyon talimatı veya kabul limitleri sunulmaz.
- Academy katalog sözleşme testine kurs, ders ön koşulu ve eğitim kapsamı doğrulaması eklendi.
- Sürüm 0.3.62-dev, Android versionCode 56. CI ve cihaz doğrulaması beklenmektedir.


## Stage 513 — Türkçe sözlük arama iyileştirmesi
- Sözlük aramasında Türkçe karakter sadeleştirme (kumaş/kumas), çok sözcüklü sorgu eşleştirmesi ve terim/alias öncelikli sıralama eklendi.
- Terim ve alias eşleşmeleri açıklama metni eşleşmelerinden daha yüksek puan alır; eşleşmeyen sorgu boş sonuç döndürür.
- Sözlük sözleşme testlerine sadeleştirilmiş Türkçe sorgular, çok sözcüklü arama, sıralama ve boş sonuç regresyonları eklendi.
- Sürüm v0.3.63-dev, Android versionCode 57. CI ve fiziksel cihaz doğrulaması beklenmektedir.


## Stage 514 — Öğretmen yanıtında doğrudan kaynak atfı
- Kaynaklı öğretmen yanıtı doğrulamasında yalnızca iddia kimliği listelenmesi artık yeterli değildir; yanıtta kanıt paketindeki en az bir doğrudan kaynak kimliği de bulunmalıdır.
- Regresyon testine iddia ID tek başına atıf edildiğinde yanıtın reddi eklendi.
- Sürüm v0.3.65-dev, Android versionCode 59; CI/cihaz testleri doğrulanmadı.


## Stage 541 — Local assistant processing engine
- Assistant home submit is wired to local message-processing dispatcher.
- Formula engine execution supported for basic textual prompts: yarn count Ne, yarn length, fabric width conversion, GSM.
- Glossary term/alias matching; service worker cache v22.
- Live LLM, CI and Android acceptance not verified.


## Stage 542
- Textile calculation engine için denye/Tex/dtex, TPM/TPI ve karışım kütlesi teorik hesapları eklendi.
- Akademi ders ekranındaki soru-cevap/quiz sunumu kaldırıldı; ayrı teknik soru-cevap modülü korunur.
- Cache v23; test, CI ve cihaz doğrulaması beklemede.


# Stage 544 — Konuşmalı asistan giriş ekranı
- Gemini benzeri sohbet kompozitörü: yazı girişi, ek dosya seçme, mikrofonla konuşmayı metne çevirme ve yanıt seslendirme.
- Tarayıcı desteklerine bağlı olarak Web Speech API, Türkçe (`tr-TR`) kullanılır.
- Sadece sınırlı boyutlu TXT, MD, CSV, JSON dosyalarının metni yerel bağlama eklenir. PDF, resim ve Office dosyaları seçilebilir fakat bu prototip içeriklerini okuyamaz.
- Canlı Gemini/LLM veya multimodal dosya analizi henüz bağlı değil. Test/CI ve Android cihaz doğrulaması yapılmadı.
\n\n# Stage 545 — Dosya ekleme deneyimini genişletme\n- Dosya seçicide tüm dosya türlerine izin verildi; sürükle-bırak ve ek listesinden dosya kaldırma eklendi.\n- Metin türlerinden sınırlı yerel çıkarım; diğer türler metadata/ek olarak tanımlanıyor, analiz için multimodal backend bekleniyor.\n- Cache v25; test/CI/Android doğrulaması pending.\n

## Stage 546 — Dosya metin çıkarımı katmanı
- Bağımsız dosya işleme modülü: TXT, MD, CSV, JSON, XML, HTML ve RTF sınırlı yerel metin çıkarımı; JSON biçimlendirme ve HTML/RTF temel temizleme.
- 1,5 MB dosya boyutu ve 12.000 karakter metin sınırları uygulanır.
- Asistan dosya çıkarım durumunu ve desteklenmeyen içerikleri yanıtında açıkça bildirir; multimodal model hâlâ bağlı değildir.
- Service Worker cache v26; otomatik test/cihaz doğrulaması pending.


# Stage 547 — Dosya türü sınıflandırma
- Dosya MIME/uzantısına göre görsel, PDF, Word, Excel, sunum, metin veya diğer sınıflandırması.
- Dosya kategori bilgisi asistan bağlamına eklenir. Bu sınıflandırma içerik analizi anlamına gelmez.
- Cache v27. Test/CI/device acceptance pending.


# Stage 548 — PDF içerik analizi hazırlığı
- PDF ekleri için açık `pdf-pending` durum etiketi eklendi; içerik metin olarak çıkarılmıyor.
- Asistan dosya bağlamı kategori ve çıkarım durumu bilgilerini birlikte içeriyor.
- PDF kütüphane entegrasyonu, bağımlılık ve Android WebView/offline paketleme uyumluluğu incelemesi sonrasında ayrı aşamada.
- Test/CI/Android kabulü beklemede.


# Stage 549 — PDF metin çıkarımı
- Yerel PDF text stream parser prototipi eklendi: Tj/TJ text operator'ları, bazı FlateDecode stream'leri ve sınırlı string decoding.
- Sınırlar: 1,5 MB, 12.000 karakter; tarama OCR, kompleks font encoding ve diğer PDF filtreleri yok.
- Node regression tests eklendi; CI yürütmesi henüz kanıtlanmadı.
- Cache v29, test/Android kabulü pending.


## Stage 550 — Kamera belge yakalama / deneysel OCR
- Sohbet alanına arka kamera ile fotoğraf çekip dosya eki olarak ekleme seçeneği eklendi (`capture=environment`).
- `TextDetector` destekli tarayıcıda görüntüden metin çıkarımı denenir; API yoksa net destek durumu bildirilir. OCR, her Android/WebView sürümünde garanti edilmez.
- Çıkarılan metin 12.000 karakter sınırında; 1,5 MB dosya sınırı geçerli. Cache v30.
- Gerçek cihaz testi ve OCR doğruluk kabulü beklemede.


## Stage 551 — Kamera/OCR entegrasyon kontrolü
- Kamera girişinin `main.js` olay bağlayıcısında literal `\\n` nedeniyle oluşan sözdizimi sorunu giderildi.
- Service Worker `APP_FILES` dizisindeki bozuk literal satır sonu düzeltildi; cache v31.
- Depoda `package.json` ve `.github/workflows/android-ci.yml` yolları bulunamadığından OCR bağımlılığı ve CI çalıştırması bu aşamada doğrulanamadı. Native Android cihaz testi bekliyor.


## Stage 552 — OCR sağlayıcı adaptörü
Görsel OCR hattına isteğe bağlı `window.BURTEKS_OCR.recognize(file)` native köprü arayüzü eklendi. Köprü sağlanmadığında TextDetector fallback'i denenir. Bu değişiklik tek başına OCR motoru sağlamaz; Android native ML Kit/Tesseract entegrasyonu, otomatik test ve cihaz kabulü beklemektedir. Service Worker cache v32.


## Stage 553 — Office dosyası metin çıkarımı
DOCX/ODT, temel XLSX/ODS ve PPTX/ODP içerik metni için yerel ZIP/XML çıkarım hattı eklendi. DEFLATE-RAW desteği tarayıcı motoruna bağlıdır; biçimlendirme, görseller, grafikler, formül hesaplama ve gelişmiş Office özellikleri destek garantisi dışındadır. Dosya ve metin sınırları korunur. Otomatik test/Android cihaz doğrulaması beklemede. Cache v33.


## Stage 554 — Office dosya testleri
DOCX ve XLSX için sıkıştırılmış ZIP fixture'ları oluşturan Node regresyon testleri eklendi; bozuk Office ZIP hata yönetimi test kapsamına alındı. XLSX sharedStrings birleştirme ve inline string hücre desteği geliştirildi. Dosyalar GitHub'dan tekrar okundu ancak testler bu oturumda çalıştırılmadı; Android cihaz/WebView kabulü bekliyor. Service Worker cache v34.


## Stage 555 — Dosya güvenliği ve CI
Office ZIP okuyucusuna dosya/merkez dizin sınır kontrolleri ve tek ZIP girdisi için 6 MB açılma sınırı eklendi. XLSX inline string ve birden çok sayfa testleri eklendi. `npm test` komutunu tanımlayan kök package.json ve Node 22 GitHub Actions kalite iş akışı oluşturuldu. İş akışının çalıştığı henüz doğrulanmadı; Android WebView ve gerçek OCR motoru entegrasyonu bekliyor. Cache v35.


## Stage 556 — Android yerel OCR entegrasyonu
- ML Kit paketlenmiş Latin metin tanıma bağımlılığı eklendi; MainActivity içine güvenilir WebView origin'i ile sınırlandırılmış AndroidOcrBridge bağlandı.
- Görsel dosyaları JS tarafında 1800 px üst sınırla JPEG'e dönüştürülerek native OCR'a aktarılır; OCR sonucu özel event ile dosya işlemciye döner. İşlem ayrı executor üzerinde çalışır ve 4 MB decode sınırı vardır.
- Android köprü / Gradle / JavaScript entegrasyonu için statik sözleşme testi eklendi.
- Android CI içindeki bozuk kaçışlı test step'i düzeltildi; Node 22 kurulumu ve npm test eklendi. Service Worker cache v36.
- Bu aşamada GitHub'a kod kaydedildi; Gradle derlemesi, emülatör ve fiziksel cihaz OCR kalite kabulü henüz doğrulanmadı. PDF sayfa OCR'ı sonraki aşamaya kaldı.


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
- Ana asistan ekranındaki açıklama, TEXORA-AI'nin canlı fabrika yönetimi, stok veya üretim kaydı tutmadığını; eğitim, teknik referans ve teorik simülasyon sunduğunu açıkça belirtir.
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


## Stage 544 — Akademi pedagojisi kod katmanı denetim planı
- Akademi soru-cevap öğretim modelinin core, type declarations, catalog, renderer, style ve test katmanlarında tutarlı uygulanması için kontrollü denetim kapsamı kaydedildi.
- Eski değerlendirme API'leri bağımlılık taraması yapılmadan kaldırılmayacak.
- Test, CI ve Android kabulü bu aşamada çalıştırılmadı.


## Stage 545 — Legacy Akademi assessment API envanteri
- Ekran sözleşmesinde quiz bulunmamasına rağmen core validate/evaluate API'leri, type declarations, catalog import/data, backend testleri ve CSS referansları hâlâ mevcut.
- Tek başına core silmenin test/import kırılmasına neden olabileceği tespit edildi; koordineli atomik temizleme bir sonraki teknik değişiklik olarak planlandı.
- Test, CI ve Android kabul sonuçları bu aşamada çalıştırılmadı.


## Stage 546 — Akademi legacy değerlendirme kodu temizliği
- Eski assessment/quiz validator/scorer API'leri, type declarations, catalog tanımları, test fixture ve assessment testleri, değerlendirme CSS paneli kaldırıldı; README Akademi tanımı güncellendi.
- Kurs doğrulaması, ders içeriği ve yerel ders ilerleme sözleşmeleri korunmuştur.
- GitHub kod değişiklikleri kaydedildi. Node test/CI ve Android kabul sonuçları henüz doğrulanmadı.


## Stage 547 — Akademi regresyon test kapsamı temizliği
- App-shell contract testindeki eski değerlendirme/scoring test bağı (929 karakterlik test bloğu) kaldırıldı.
- Önceki aşamadaki kurs ve ders ilerleme sözleşmeleri korunuyor. Testler henüz çalıştırılmadı; bu aşama kod inceleme ve test kapsamı temizliğidir.


## Stage 548 — Akademi ilerleme yedek bütünlüğü sözleşmeleri
- Yerel Akademi ilerleme yedeğinin dışa aktarma/temizleme/geri yükleme round-trip senaryosu sözleşme testlerine eklendi.
- Geçersiz JSON, bilinmeyen ders kimliği, desteklenmeyen yedek sürümü ve 64 KB sınırı test kapsamına alındı; başarısız import sonrası mevcut kaydın korunması kontrol ediliyor.
- Depolama yazma hatası sırasında import başarı iddiasının olmaması test edildi.
- Test kodu GitHub'a kaydedildi; testler burada çalıştırılmadı. CI ve Android doğrulaması beklemede.


- Stage 549: Akademi katalog değişimi ve ilerleme kurtarma sözleşmesi eklendi. Değişen katalogla uyumsuz ilerleme reddedilirken ham yerel kayıt korunur; eski katalogla yedekten geri dönüş testi eklendi. Otomatik migrasyon yok; test/CI/Android doğrulaması pending.


## Stage 565 — Çevrim içi sohbet güvenlik yüzeyi incelemesi
- Sohbet istemcisi ve SQL migration statik olarak gözden geçirildi: profil arama yalnızca oturum açmış kullanıcılara; mesaj okuma/gönderme etkin birebir konuşma üyeliği ve engel kontrolüne; bildirimler opak mesaj kimliğine dayanıyor.
- Raporlama, engelleme, iletişim isteği ve mesaj hız sınırları mevcut; bu katmanların gerçek Supabase ortamında uygulanıp çalıştığı henüz doğrulanmadı.
- Bulgu/riski: hesap yaş doğrulaması, moderatör operasyonu, güvenli kullanım/çocuk koruma süreçleri, gerçek ortam RLS ve Realtime yapılandırma denetimleri yayın öncesi zorunlu. Şu an canlı sohbet yapılandırılmamış ve iki hesapla test edilmemiş.
- Aşama kod değişikliği değil, statik risk incelemesi ve yayın kontrol listesi olarak kaydedildi. SQL/test/Android doğrulaması bu aşamada çalıştırılmadı.


## Stage 566 — Çevrim dışı önbellek manifesti kontrat kontrolü
- Service Worker `src/service-worker.js` önbellek dosya manifesti için contract testi eklendi: kaynak dosya ağacında manifestteki tüm varlıkların bulunması ve temel install/activate işaretleri.
- Test kodu commit edildi, ancak test çalıştırılmadı; sonuç doğrulanmış değildir.
- Cache install `addAll` atomik davranış gösterdiğinden tek bir eksik varlığın kurulumun tamamını başarısız kılabileceği riskine dikkat çekildi. Bu test kaynak listesi tutarlılığını hedefler; WebView çevrim dışı davranışını kanıtlamaz.
- Gerçek Android/WebView bağlantı kesilmesi, ilk kurulum ve güncelleme senaryoları henüz test edilmedi.


# Stage 567 — Uygulama ekranı hata dayanıklılığı

- Ana render/route akışı try/catch sınırına alındı; ekran üretimi veya bağlayıcı işlemler hata verirse kullanıcıya teknik ayrıntı sızdırmayan hata paneli gösteriliyor.
- Panel ana sayfaya dönüş ve ekranı tekrar deneme eylemleri sunuyor; hatalı ekranın tekrar render edilmesi mümkün.
- Eksik uygulama-shell DOM hedefleri için erken koruma eklendi. Sohbet ekranı dışına geçiş sırasında cleanup hataları da kontrol edildi.
- Render hata fallback'i ve shell guard için statik contract test eklendi; test bu oturumda çalıştırılmadı.
- Service Worker cache v42 oldu.
- Gerçek tarayıcı/Android WebView testleri, Node test çalıştırması ve Android derlemesi henüz yapılmadı. Hata panelinin cihazda çalıştığı doğrulanmış değildir.


## Stage 568 — Navigasyon ve modül bağlantı bütünlüğü

- Navigasyon rotaları ile screens.js renderer case'leri karşılaştırıldı; home rotası renderer default davranışıyla karşılanıyor, diğer menü rotalarının ekran karşılığı mevcut.
- main.js içindeki ekran binder çağrıları ile fonksiyon tanımları statik olarak karşılaştırıldı. Akademi ekranında artık bulunmayan bindAcademyAssessment() çağrısı tespit edildi.
- Eski assessment/quiz kapsamı daha önce kaldırıldığı için stale binder çağrısı kaldırıldı; Akademi ekranının render aşamasında gereksiz ReferenceError üretmesi önlendi.
- Yeni contract test; menü rotalarının renderer karşılığını, çağrılan binder fonksiyonlarının tanımlı olmasını ve kaldırılmış assessment binder'a geri dönüş yapılmamasını kontrol eder.
- Kod ve test GitHub main dalına kaydedildi. Test bu oturumda çalıştırılmadı; gerçek tarayıcı/Android ekran gezinmesi ve CI doğrulaması beklemede.
- Kapsam değişmedi: uygulama tekstil eğitimi, teknik referans ve teorik simülasyon platformudur; canlı fabrika operasyonu veya gerçek işletme kayıt sistemi değildir.


## Stage 569 — Yerel depolama okuma hatası dayanıklılığı

- Teknik Bilgi Merkezi yerel taslak deposunda `storage.getItem()` erişimi kontrollü hata sınırına alındı.
- Depolama okuma hatası artık bozuk/boş veri gibi değerlendirilmez; açık hata mesajı verir ve kayıtları değiştirmeden bırakır.
- JSON/şema doğrulama hataları kendi doğrulama yollarında kalır; varsayılan seed veya veri yazımı tetiklenmez.
- Geçici okuma hatasında sıfır yazma, mevcut ham verinin korunması ve depolama erişimi geri geldiğinde yeniden okuma davranışı için regresyon testi eklendi.
- GitHub main'e kaydedildi. Node testleri, CI, Android build ve cihaz testi bu oturumda çalıştırılmadı; kabul durumu BEKLEMEDE.
- Akademi ilerleme deposu ve teknik bilgi taslak deposu ayrı anahtarlar kullanmaya devam eder; kapsam yalnızca eğitim/referans taslaklarıdır.

## Stage 570 — Yerel depolama kotası ve yazma hataları
- Akademi ilerleme yazımı ve yedek geri yüklemesi, depolama yazma hatalarında kontrollü hata üretir; temizleme hatası da açıkça raporlanır.
- Teknik Bilgi Merkezi taslak deposunda normal kayıt ve ilk kurulum seed yazımları depolama hatalarına karşı korumalıdır.
- Kota/yazma hatasında önceki kayıtların değişmediğini doğrulayan iki regresyon testi eklendi.
- Kod ve testler GitHub main dalına kaydedildi; testler bu oturumda çalıştırılmadı. CI, Android derlemesi ve cihaz doğrulaması beklemede.
- Depolama kotası cihazda artırılmaz; başarısız işlem başarı olarak raporlanmaz.


## Stage 571 — Depolama hatalarının kullanıcı arayüzüne aktarılması
- Akademi ilerlemesi ve Teknik Bilgi Merkezi depolama hataları erişilebilir hata durumu ve kullanıcı kontrollü yeniden deneme eylemiyle gösterilir.
- Kota/erişim/yazma hataları yeniden denemeye yönlendirilir; sıradan doğrulama hatalarında gereksiz depolama yeniden denemesi sunulmaz.
- Başarılı durumlarda canlı bölge bilgilendirici/polite moda döner. Yeniden deneme ekranın mevcut rotasını yeniden render ederek yapılır.
- Yardımcı modül için sözleşme testleri eklendi; bu oturumda test, CI, Android derlemesi ve cihaz doğrulaması çalıştırılmadı.


# Stage 572 — TEXORA-AI marka uyumlaştırması
- Uygulama yapılandırmasındaki görünür marka adı ve Android launcher uygulama etiketi TEXORA-AI olarak güncellendi.
- Ana uygulama render hata mesajları ve log metinlerindeki eski marka adı TEXORA-AI ile uyumlaştırıldı.
- Legacy Android application ID `com.burteks.ai` ve köprü/event isimleri uyumluluk için değiştirilmedi.
- Test, CI ve Android cihaz doğrulaması henüz yapılmadı.


## Stage 573 — Uygulama içi geliştirici bilgisi
- Navigasyona Hakkında ekranı eklendi; geliştirici adı Abdurrahman Çiftçi ve © 2026 telif bilgisi uygulama içinde gösterilir.
- Ana ekran, sohbet girişleri ve ekran metinlerinde görünür BURTEKS-AI markası TEXORA-AI ile uzlaştırıldı. Legacy Android köprü/event isimleri korunur.
- Test, CI ve Android cihaz doğrulaması bu değişiklik için henüz yapılmadı.


## Stage 574 — Ekran başlığı ve erişilebilir gezinme bağlamı
- Route değişiminde tarayıcı/WebView belge başlığı ilgili ekran adı ve TEXORA-AI markasıyla güncellenir; ekran başlıkları Ana Sayfa, Hesaplamalar, Akademi, Teknik Bilgi, AI Öğretmen, Sohbet ve Hakkında için eşleştirilir.
- Değişiklik uygulama render akışında yapılmıştır; test ve CI/Android doğrulaması henüz çalıştırılmadı.


## Stage 575 — Navigasyon hash normalizasyonu
- Navigasyon rotası eşleştirilmeden önce hash içindeki sorgu bölümü ayrılır, boşluklar temizlenir ve sondaki slash karakterleri kaldırılır.
- `#/academy/` gibi slash ile biten rotalar mevcut rota kimliğiyle eşleştirilerek gereksiz ana sayfa fallback'i önlenir.
- Test/CI, Android build ve fiziksel cihaz doğrulaması bu aşamada çalıştırılmadı.


## Stage 576 — Navigasyon erişilebilirlik semantiği
- Navigasyon aktif rota değeri render öncesi normalize edilir; bilinmeyen aktif rota ana sayfa durumuna düşer.
- Bağlantılara `data-route` ve `title` tanımları eklendi; aktif bağlantının `aria-current="page"` semantiği korunup tutarlı hale getirildi.
- Test/CI ve Android cihaz doğrulaması bu aşamada çalıştırılmadı.


# Stage 577 — Kamera belge okuma akışının asistan girişine bağlanması
- Ana ekrandaki kamera/dosya ekleme akışı, kullanıcı ayrıca soru yazmasa da eklenen belgeyi okuma ve özetleme isteğiyle gönderim bağlamı oluşturacak şekilde iyileştirildi.
- Android tarafındaki mevcut ML Kit OCR köprüsü fotoğraf ve PDF OCR akışlarıyla birlikte kullanılmaya devam ediyor; OCR metni dosya işlemcisi üzerinden asistan bağlamına alınır.
- OCR sonuçları, canlı multimodal model bağlantısı olmadığı sürece yerel metin çıkarımı ve sınırlı yerel işlem katmanı kapsamında değerlendirilir; genel AI analizi garanti edilmez.
- Kod GitHub'a kaydedildi. Test, CI, Android derlemesi ve fiziksel cihaz kabulü bu aşamada çalıştırılmadı.


# Stage 578 — Belge ve fotoğraf giriş boyut sınırı
- Yerel dosya metin çıkarma katmanının dosya boyutu üst sınırı 1,5 MB'tan 4 MB'a yükseltildi; fotoğraf ve PDF ekleme akışlarında daha geniş kaynak dosyası kabulünü destekler.
- Native OCR köprüleri kendi 4 MB işlenmiş payload sınırlarını ve sayfa/çıktı sınırlarını korur.
- Kod GitHub'a kaydedildi. Test, CI, Android build ve cihaz kabulü bu aşamada çalıştırılmadı.
## Stage 579–581 — Marka uyumu ve Android sözleşme kontrolleri
- PWA manifesti ve uygulama kabuğundaki görünür marka TEXORA-AI ile eşitlendi; Android çevrim dışı öğretmen sistem talimatındaki eski marka ifadesi düzeltildi.
- Navigasyon/Hakkında ve render hata sözleşmesi testleri yeni marka ve mevcut 7. rota ile uyumlandı.
- 4 MB dosya sınırı değişikliğinden sonra eski 1,5 MB beklentili regresyon testi güncellendi.
- Bu aşamaların kaynak değişiklikleri main dalına kaydedildi. Testlerin başarılı olduğu yalnızca ilgili CI adımları için geçerlidir; Android paketleme ve cihaz doğrulaması ayrı kabul kapılarıdır.

## Stage 582 — Çevrim dışı model yayıncı güveni ve CI durum denetimi
- PinnedEcdsaPublisherSignatureVerifier.kt, android/app/build.gradle.kts ve model manifest üretim betiği incelendi.
- Model yayıncı doğrulaması yalnızca release/build ortamına dışarıdan verilen key ID ve DER biçimli P-256 public key ile etkinleşir. Eksik veya kısmi yapılandırmada model kurulumu/çalıştırılması kapalı kalır; bu güvenlik davranışı korunacaktır.
- Depoda gerçek yayıncı public key yapılandırması, imzalı model manifesti veya model ağırlık dosyası bulunduğuna dair kanıt yoktur. Bu nedenle cihazda çalışan çevrim dışı LLM henüz tamamlanmış değildir.
- Android CI run 45366276729 denetiminde Node tabanlı dosya işlemci/OCR köprü test adımı başarılıdır. Android SDK kurulumu halen sürüyor; Gradle, unit test, debug/release derleme, emulator ve APK içerik doğrulama adımları henüz başlamamıştır. Android build başarılı olarak raporlanamaz.
- Backend run 45366276734 için henüz job sonucu dönmemiştir.
- Sonraki kabul kapıları: güvenilir yayıncı anahtarının güvenli dış yapılandırılması, resmi/uyumlu model paketinin temini ve imzalı manifest üretimi, Android CI'nin tamamlanması ve gerçek cihazda uçak modu altında inference testi.
- Ara APK/ZIP yayımlanmaz. Nihai teslim ancak kurulum ve çevrim dışı çalışma doğrulandıktan sonra yapılır.
## Stage 583 — Android kabul koşularının iptal dayanıklılığı
- Android CI concurrency ayarı cancel-in-progress=true değerinden false değerine alındı. Android SDK, Gradle, derleme ve emülatör kabul adımları uzun sürdüğü için sonraki doküman/kod commitlerinin çalışan Android doğrulamasını otomatik iptal etmesi önlenir; yeni koşular aynı concurrency grubunda sıraya alınır.
- Önceki Android koşusu 45366276729, Stage 582 commitinden sonra yeni push nedeniyle derleme adımında iptal edilmişti; bu nedenle Android build sonucu alınamamıştı.
- Yeni Android CI koşusu 45366522538 başlatıldı. Son kontrolde Node testleri başarılı, Android SDK kurulumu sürüyordu. Sonraki CI koşuları iptal yerine kuyruklanacak şekilde yapılandırıldı.
- Bu aşama CI orkestrasyon iyileştirmesidir; Android derlemesinin, emülatör testlerinin veya çevrim dışı LLM inference'ının başarılı olduğunu kanıtlamaz.

## Stage 584 — Marka ve CI concurrency sözleşme testlerinin güncellenmesi
- Stage 572–583 değişikliklerinden sonra iki eski backend contract beklentisi güncelliğini yitirmişti: Android workflow testi `cancel-in-progress: true` bekliyor, PWA testi manifestte `BURTEKS-AI` bekliyordu.
- Test beklentileri mevcut gerçek yapılandırmayla eşitlendi: Android kabul workflow'u için `false`, PWA kısa adı için `TEXORA-AI` doğrulanır.
- Önceki backend CI koşusunda 258 testten 256'sı başarılı, bu iki eski beklenti başarısızdı. Düzeltmeler main dalına kaydedildi; yeni CI koşusunun sonucu ayrıca doğrulanmalıdır.
- Android build ve emülatör testi ayrı kabul kapılarıdır. Çevrim dışı LLM için imzalı model, güvenilir yayıncı anahtarı ve cihaz üzerinde inference doğrulaması hâlâ gereklidir.
- Ara APK/ZIP teslim edilmez.

## Stage 585 — Çevrimdışı model içe aktarma/kaldırma işlemlerinin karşılıklı kilitlenmesi
- Android köprüsünde model aktarımı devam ederken kaldırma işlemi başlatılması ve kaldırma onayı açıkken yeni model aktarımı başlatılması engellendi.
- Kaldırma onay penceresi dışarı dokunarak kapatılamaz; kullanıcı vazgeçerse işlem kilidi serbest bırakılır, kaldırma tamamlanınca da kilit `finally` ile bırakılır.
- Böylece mevcut model dosyası ile geçici imzalı aktarım oturumunun eşzamanlı değişmesi önlenir. Yayıncı imzası doğrulama kapısı değiştirilmedi.
- Bu kod değişikliği CI/Android testleriyle ayrıca doğrulanmalıdır; model dosyası ve gerçek yayıncı anahtarı hâlâ sağlanmış değildir.
- Ara APK/ZIP teslim edilmez.

## Stage 586 — LiteRT-LM Qwen3 model kaynağı ve artifact parmak izi doğrulaması
- LiteRT Community'nin `litert-community/Qwen3-1.7B` model kartı incelendi. Mevcut INT4 aday dosya: `Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm`; yayınlanan boyut 977 MB (model kartında yaklaşık 932 MB), bağlam uzunluğu 4096 ve lisans Apache-2.0 olarak belirtiliyor.
- Model kartındaki dosya SHA-256 özeti: `2eeffef7b51bc3e1225ea69fe7aa5f417397934b56a5b6c20cc068d6fd2c918b`. Bu değer resmi kaynakta listelenen artifact parmak izidir; henüz indirilen yerel dosya üzerinde bağımsız olarak yeniden hesaplanmadı.
- Kaynak: https://huggingface.co/litert-community/Qwen3-1.7B
- Önemli güvenlik ayrımı: SHA-256 eşleşmesi dosya bütünlüğü için yararlıdır ancak mevcut uygulamanın beklediği yayıncı imzalı manifestin yerine geçmez. Model kartında uygulamamızın doğrulayıcısına uygun imzalı manifest/yayıncı public key yayımlandığı doğrulanmadı.
- Bu nedenle model dosyası depoya eklenmedi, güven kapısı gevşetilmedi ve model çalışır ilan edilmedi. Sonraki adım, model yayıncısından doğrulanabilir imzalı dağıtım metadata'sı veya TEXORA-AI için güvenli release signing yapılandırması sağlanmasıdır.
- Android CI run 45366522538 emülatör aşamasında hâlâ sürüyor; Stage 585 main commitinin Android CI run 45367321073 henüz kuyruğa alınmış durumda. Yeni Android kabul sonucu bekleniyor.
- Ara APK/ZIP teslim edilmez.

## Stage 587 — Model yaşam döngüsü karşılıklı dışlama regresyon testleri
- Android model aktarımı ve kaldırma akışları için backend sözleşme testlerine ek regresyon kapsamı eklendi.
- Testler iki işlem bayrağının volatile tanımını, kaldırma sırasında aktarımın ve aktarım sırasında kaldırmanın engellenmesini, onay penceresinin iptal davranışını ve kaldırma işlemi finally bloğunda kilidin serbest bırakılmasını doğrular.
- Testler kaynak sözleşmesi seviyesindedir; gerçek Android Activity/SAF etkileşimi ve cihaz testi yerine geçmez.
- Stage 586 commitindeki backend CI ve kod kalitesi kontrolleri başarılıdır. Android CI Stage 586 için henüz başlamamıştı; yeni koşu Stage 587 değişiklikleriyle tetiklenecektir.
- Çevrimdışı LLM için model ağırlıkları ve yayıncı imza anahtarı hâlâ uygulamaya güvenli biçimde bağlanmamıştır; inference doğrulanmış değildir.
- Ara APK/ZIP teslim edilmez.

## Stage 588 — Model yaşam döngüsü regresyon testinin eşzamansız temizlik akışına uyarlanması
- Stage 587 backend koşusunda 259 testten 258'i geçti; yeni testteki tek hata üretim kodunda değil, test regex'inin iki iç içe `finally` bloğunu ardışık sanmasındaydı.
- Gerçek Kotlin akışı incelendi: model kaldırma işi önce AI executor'da unload yapıyor, sonra model import executor'ına silme işini aktarıyor ve kaldırma bayrağını silme işi tamamlanınca finally içinde serbest bırakıyor.
- Regresyon testi, bu eşzamansız iç içe akışı doğru biçimde kontrol edecek şekilde düzeltildi; üretim kodunun güvenlik davranışı değiştirilmedi.
- Düzeltme commit'i: `5d16b2c88aa3a419364de39221fb0e0669f0057a`. Yeni CI koşusunun sonucu bekleniyor.
- Ara APK/ZIP teslim edilmez.

## Stage 589 — LiteRT-LM için 64 bit süreç ön koşulu
- Cihaz denetimi artık yalnızca cihazın ARM64 ABI desteğine bakmıyor; uygulamanın gerçekten 64 bit Android sürecinde çalıştığını da doğruluyor (`Process.is64Bit()`).
- ARM64 donanımda 32 bit süreçle çalışan kurulumlar model başlatılmadan önce açıklayıcı nedenle reddediliyor; ana uygulama kullanılabilir kalıyor.
- JVM birim testlerine 32 bit süreç reddi ve birleşik ön koşul kontrolleri eklendi.
- Kod commit'leri: `97708ef9`, `e18793de`, `af8a1623`, `8c8e619d`.
- Android CI ve yeni birim test sonuçları bekleniyor; cihazda gerçek model çıkarımı henüz doğrulanmadı.

## Stage 590 — Android emülatör sözleşmesinin güncellenmesi
- Android smoke testindeki uygulama başlığı kontrolü güncel TEXORA-AI markasıyla eşitlendi; eski BURTEKS-AI başlık beklentisi kaldırıldı.
- Enstrümantasyon testlerine test sürecinin 64 bit çalıştığını doğrulayan kontrol eklendi. Bu kontrol LiteRT-LM için cihaz ön koşulunu doğrular; model çıkarımını tek başına kanıtlamaz.
- Önceki Stage 589 CI: backend başarılı, kod kalitesi başarılı; Android koşusu hâlâ emülatör aşamasında/pending zincirinde.
- Kod commit'i: `98029d78`. Sonraki CI koşuları bu değişikliği doğrulayacak.
- Gerçek cihazda model çıkarımı ve güvenilir imzalı model henüz doğrulanmadı.

## Stage 591 — Gerçek Android toolchain ile LiteRT-LM uyumluluk kapısının bağlanması
- Backend Android sözleşme testine gerçek `android/build.gradle.kts`, `android/app/build.gradle.kts` ve CI workflow dosyalarından AGP, Kotlin plugin, LiteRT-LM runtime, minSdk ve Gradle sürümlerini okuyan kontrol eklendi.
- Test, bu gerçek değerleri mevcut `assessLiteRtLmBuildCompatibility` kapısından geçiriyor; Gradle veya eklenti sürümleri değişip uyumluluk varsayımı güncellenmezse CI yakalayacak.
- Kontrol sonucu yalnızca `BUILD_CANDIDATE` olabilir; gerçek derleme, ABI ve fiziksel cihaz inference doğrulamasının yerine geçmediği ayrıca assert ediliyor.
- Kod commit'i: `1a365920`. CI sonucu bekleniyor.
- Android CI Stage 590 commit zincirinde henüz kuyruğa alınmış durumda; son emülatör kabul koşusu tamamlanmadı.
- Model yayıncı public key'i ve gerçek imzalı model manifesti henüz sağlanmadı; trust gate kapalı kalıyor.

## Stage 592 — Gradle iki parçalı sürüm biçiminin uyumluluk kontrolüne eklenmesi
- Stage 591 CI'sinde gerçek Android yapılandırmasından gelen `8.9` Gradle sürümünün üç parçalı sürüm regex'i nedeniyle `UNKNOWN` döndürdüğü tespit edildi.
- Sürüm ayrıştırıcısı artık `8.9` değerini `8.9.0` olarak normalize ediyor; üç parçalı sürüm ve ek tanımlayıcılar desteği korunuyor.
- İki parçalı Gradle sürümü için regresyon testi eklendi.
- Kod değişiklikleri: `2343851b`, `480c7614`; CI sonucu bekleniyor.
- Bu kontrol yalnızca sürüm uyumluluk adayını işaretler; Android derleme/emülatör/cihaz testlerinin yerine geçmez.


## Stage 593 — Çevrim dışı model kaldırma sonrası arayüz durumunun eşitlenmesi
- Model kaldırma akışında Android motoru bellekten kapatılıyordu ancak WebView tarafına `unloaded` çalışma zamanı olayı gönderilmiyordu. Bu nedenle arayüz, model kaldırıldıktan sonra eski yüklü durumunu gösterebiliyordu.
- Kaldırma tamamlandığında artık runtime `unloaded` olayı gönderiliyor; başarılı kaldırma sonucu mevcut JS akışı üzerinden model güven durumunu yeniden sorguluyor.
- Büyük model dosyasının SHA-256 kontrolü UI thread üzerinde yapılmaması için kurulu model incelemesi model aktarım executor'ında başlatılıyor.
- Android köprü sözleşme testine kaldırma sonrası runtime ve güven durumu eşitleme regresyonu eklendi.
- Bu aşama kaynak ve sözleşme testi düzeyinde doğrulanmalıdır; gerçek Android derleme/emülatör/cihaz sonuçları ayrıca beklenir.
- Ara APK/ZIP teslim edilmez.



## Stage 594 — Sürüm metadata bütünlüğünün README ve CI arasında doğrulanması
- README üst bilgisinde tarihsel kalan geliştirme sürümü `0.3.25-dev` / versionCode `20` değerleri gerçek uygulama yapılandırmasıyla eşitlendi: `0.3.78-dev` / versionCode `72`.
- Android backend sözleşme testine README, `src/app/configuration.js`, `android/app/build.gradle.kts` ve Android workflow APK metadata kontrolünü aynı testte karşılaştıran regresyon kapsamı eklendi.
- Test yalnızca sürüm tanımlarının tutarlılığını doğrular; Android derlemesi, emülatör, APK artifact veya fiziksel cihaz kabulü yerine geçmez.
- Değişiklikler GitHub `main` dalına kaydedildi. Bu commitler için yeni CI koşularının sonucu ayrıca kontrol edilmelidir.
- Çevrim dışı LLM için yayıncı anahtarı, imzalı manifest, model artifact ve cihazda uçak modu inference doğrulaması hâlâ beklemededir.
- Ara APK/ZIP teslim edilmez.


## Stage 595 — Yayıncı imza doğrulaması sırasında model dosyası değişim koruması
- `OfflineAiModelTrustGate` ilk SHA-256/boyut kontrolü ve yayıncı imza doğrulamasından sonra model dosyasını ikinci kez akış halinde hash eder.
- İkinci hash; doğrulayıcı çağrısı sırasında dosya aynı boyutta değiştirilmiş olsa bile manifest SHA-256 eşleşmesini zorunlu tutar. Boyut üst sınırları ve metadata yeniden okuma kontrolü korunur.
- JVM testine imza doğrulayıcı callback'i sırasında aynı uzunlukta model dosyası değişimi regresyon testi eklendi.
- Backend Android sözleşme testine ikinci hash ve regresyon testi beklentisi eklendi.
- Test/derleme sonuçları CI üzerinde ayrıca doğrulanmalıdır; bu commit kaydı tek başına başarılı test anlamına gelmez.
- Yayıncı anahtarı, gerçek imzalı model artifact'i ve uçak modu fiziksel cihaz inference kabulü hâlâ beklemede. Ara APK/ZIP teslim edilmez.


## Stage 596 — Çevrim dışı model dosyalarında sembolik bağlantı engeli
- `OfflineAiModelTrustGate` model ve bütünlük metadata girdilerinin kanonik yolunu kontrol eder; sembolik bağlantı üzerinden farklı bir dosyaya yönlendirilmiş girdileri reddeder.
- Model ve metadata dosyasının aynı kanonik özel dizinde bulunması zorunlu hale getirildi.
- JVM regresyon testi model ve metadata sembolik bağlantılarını ayrı ayrı reddetme davranışını kapsar; sembolik bağlantı desteklemeyen test dosya sistemlerinde test güvenli biçimde atlanır.
- Backend Android sözleşme testi yeni güvenlik kontrollerini doğrular.
- CI/Android derleme sonuçları ayrıca doğrulanmalıdır. Gerçek yayıncı anahtarı, imzalı model artifact'i ve fiziksel cihaz çevrim dışı inference kabulü beklemededir.
- Ara APK/ZIP teslim edilmez.


## Stage 597 — Çevrim dışı inference kuyruğu ve Activity kapanış güvenliği
- Android native köprü aynı anda yalnızca bir inference isteğinin kuyruğa alınmasına izin verir; yinelenen istekler busy durumuyla geri çevrilir.
- İşlem başarı, hata veya kapanış yoluyla bittiğinde istek kilidi finally içinde serbest bırakılır.
- Activity kapanışında offlineAiShuttingDown işaretlenir; henüz başlamamış inference işi atlanır ve kapanıştan sonra WebView'e yanıt olayı gönderilmez.
- Executor'ın kapanış sırasında yeni işi reddetmesi durumunda istek kilidi güvenli biçimde sıfırlanır.
- Backend Android sözleşme testi kuyruk sınırı ve kapanış davranışını kapsar.
- CI, Android emülatör ve fiziksel cihaz sonuçları ayrıca doğrulanmalıdır; bu aşamada çalıştırılmış test sonucu iddia edilmez. Ara APK/ZIP teslim edilmez.


## Stage 598 — Bellek baskısında güvenli executor kabulü
- Çevrim dışı modelin bellek baskısı sırasında kapatılması ortak `enqueueOfflineAiTask` kapısından geçirilir.
- Activity kapanış işareti varsa yeni görev kuyruğa alınmaz; görev kuyruktayken kapanış başlarsa görev gövdesi çalıştırılmaz.
- Executor kapanmışsa `RejectedExecutionException` kontrollü biçimde ele alınır; bellek temizliği callback veya uygulama kapanış hatasına dönüşmez.
- Bellek baskısı cleanup akışını ve executor kabul kapısını denetleyen backend sözleşme testi eklendi.
- Otomatik test/Android build/AVD/cihaz sonuçları ayrıca doğrulanmalıdır; bu commitler başarılı CI kanıtı değildir. Ara APK/ZIP paylaşılmaz.


## Stage 599 — Model aktarımında kapanış ve iptal güvenliği
- Model dosyası aktarımı sırasında Activity kapanır veya worker interrupt edilirse kopyalama döngüsü iptal edilir ve geçici dosya temizlenir.
- İmzalı manifest doğrulaması ve model yerleştirme başlamadan önce kapanış/interrupt kontrolü yapılır; yarım kalan doğrulama yolunda metadata staging, model staging ve geri alma dosyaları temizlenir.
- Kapanış sonrasında model aktarım sonucu WebView'e gönderilmez; executor görevi reddederse işlem bayrağı sıfırlanır.
- Model aktarım/kurulum iptali ve kapanış davranışı backend Android sözleşme testine eklendi.
- CI, Android derleme/emülatör ve fiziksel cihaz doğrulaması ayrıca beklenir; bu aşamada testlerin çalıştırıldığı iddia edilmez. Ara APK/ZIP teslim edilmez.


## Stage 600 — Android model yaşam döngüsünde görev kabul güvenliği
- Model durumu sorguları, çevrimdışı çalışma zamanı sorguları, model yükleme/boşaltma ve kaldırma akışları korumalı executor yardımcılarına taşındı.
- Model içe aktarma executor'ı için kapanış denetimli görev kabulü eklendi; Activity kapanırken yeni iş kabul edilmiyor ve kuyruktaki iş gövdesi çalıştırılmıyor.
- Model kaldırma sırasında çevrimdışı görev veya dosya silme görevi reddedilirse kaldırma kilidi açık kalmıyor.
- Activity kapanışındaki native model boşaltma görevi reddedilse de kapanış akışı devam ediyor.
- Android köprü çağrılarının doğrudan executor kullanımını engelleyen backend sözleşme testi eklendi.
- CI/Android derleme/emülatör/fiziksel cihaz sonuçları henüz doğrulanmış değildir; ara APK/ZIP teslim edilmez.


## Stage 601 — Kurulu modelin yeniden keşif ve bütünlük taraması
- Uygulama açılışında kurulu model taraması dosya boyutu sınırlarıyla çalışır; model ve metadata sembolik bağlantı/canonical-path denetiminden geçer.
- Metadata okuması iki geçişte de 64 KiB ile sınırlandırıldı; tarama sırasında metadata değişikliği tespit edilirse yerel bütünlük doğrulaması başarısız sayılır.
- Büyük model özeti çıkarılırken kapanış/interrupt kontrolü ve azami model boyutu uygulanır; Activity kapanırken geç sonuç WebView'e gönderilmez.
- Yerel SHA-256 bütünlüğü ile yayıncı imzası doğrulaması ayrı durumlar olarak raporlanmaya devam eder; imza anahtarı yapılandırılmamışsa yayıncı doğrulaması başarılı gösterilmez.
- Android sözleşme testine yeniden keşif güvenlik kontrolleri eklendi. CI ve gerçek cihaz doğrulaması ayrıca beklenmektedir.


## Stage 602 — İmzalı model doğrulamasında iptal güvenliği
- OfflineAiModelTrustGate, metadata okuma ve modelin ilk/ikinci SHA-256 taraması boyunca worker interrupt durumunu kontrol eder.
- Yayıncı imza doğrulayıcısı çalışırken görev iptal edilirse doğrulama başarısız kapalı sonuç verir; kesilmiş bir doğrulama güvenilir model olarak kabul edilmez.
- İmza kontrolü sırasında worker interrupt edilmesi için JVM regresyon testi eklendi; test sonunda thread interrupt bayrağı temizlenir.
- Bu aşama kod ve test kapsamı değişikliğidir; CI, Android derleme/emülatör ve fiziksel cihaz sonuçları ayrıca doğrulanmalıdır. Ara APK/ZIP teslim edilmez.


## Stage 603 — Model güven kapısında eşzamanlı doğrulama kilidi
- OfflineAiModelTrustGate, ayrı doğrulayıcı nesneleri üzerinden aynı süreçte eşzamanlı model/metadata güven taraması başlatılmasını process-wide AtomicBoolean kilidiyle engeller.
- Kilit doluyken ikinci doğrulama bekletilmeden fail-closed sonuç verir; ilk doğrulama başarı, hata veya iptal ile bittiğinde kilit finally içinde serbest bırakılır.
- Ayrı verifier örnekleriyle eşzamanlı doğrulama girişimini kapsayan JVM regresyon testi eklendi.
- Bu kilit, uygulama içi güven taramalarını seri hale getirir; harici dosya değişikliklerine karşı hash, metadata yeniden okuma ve canonical-path kontrollerinin yerine geçmez.
- CI, Android derleme/emülatör ve fiziksel cihaz kabul sonuçları ayrıca doğrulanmalıdır. Ara APK/ZIP teslim edilmez.


## Stage 604 — Model doğrulama kilidi regresyonlarının sağlamlaştırılması
- Stage 603 eşzamanlı doğrulama testinde ilk worker'ın imza doğrulayıcısı başarılı sonuç verdiği halde test beklentisinin yanlışlıkla false olduğu tespit edildi; beklenti true olarak düzeltildi.
- İmza doğrulayıcısı exception fırlattığında process-wide kilidin finally üzerinden bırakıldığını ve sonraki geçerli doğrulamanın çalışabildiğini denetleyen regresyon testi eklendi.
- Bu aşama test kodunu düzeltir ve ek kapsam sağlar; testler bu ortamda çalıştırılmış sayılmaz. CI/Android build/emülatör ve fiziksel cihaz kabulü ayrıca doğrulanmalıdır.
- Ara APK/ZIP teslim edilmez.


## Stage 605 — Çevrim dışı model çiftinin kesintili kurulumdan kurtarılması
- Model ve imzalı metadata dosyaları değiştirilmeden önce kalıcı işlem işareti geçici dosyaya yazılır, senkronize edilir ve atomik yeniden adlandırmayla yayımlanır; işaret önceki iki dosyanın varlık durumunu kaydeder.
- Uygulama kurulumun ortasında kapanırsa sonraki model incelemesi güven kapısını çalıştırmadan önce eski model/metadata çiftini geri yükler; ilk kurulum yarım kaldıysa eksik yeni dosyalar temizlenir.
- İşlem işareti yalnızca yeni model ve metadata birlikte yerleştirildikten sonra kaldırılır. Geri alma tamamlanamazsa işaret korunur ve model güvenilir kabul edilmez.
- Kurulum hatası yakalandığında aynı kurtarma yordamı kullanılır; model ve metadata için ayrı ayrı sessiz geri alma denemeleri kaldırıldı. Kullanıcı modeli kaldırmak istediğinde de önce bekleyen işlem günlüğü kurtarılır; başarısız kurtarma dosya silmeyi durdurur.
- Android kaynak sözleşme testine işlem günlüğü, geri yükleme ve model incelemesinden önce kurtarma koşulları eklendi. Test/CI, Android build, emülatör ve fiziksel cihaz sonucu ayrıca doğrulanmalıdır.
- Ara APK/ZIP teslim edilmez.


## Stage 606 — Model kurtarma günlüğü ve yedek temizliği güvenliği
- Kurtarma günlüğü en fazla 256 bayt ve tam üç satırlı sabit şema ile kabul edilir; ek, yinelenen, eksik veya bozuk alanlar güvenli biçimde reddedilir.
- Günlük, model, metadata ve yedek dosyalarının canonical konumları model klasörünün doğrudan çocukları olmalıdır; başka konuma yönlenen sembolik bağlantı/kanonik yol sapmaları reddedilir.
- İşlem günlüğü yoksa tamamlanmış işlemden kalan yedekler ancak gerçekten silinebildiklerinde temizlik başarılı sayılır. Silme hataları artık sessizce geçilmez.
- Geri alma tamamlandığında yedeklerin kalmadığı doğrulanır; geçici parça dosyaları da aynı klasör sınırında kontrol edilerek temizlenir.
- Android kaynak sözleşme testine günlük biçimi, boyut sınırı, canonical yol ve yedek temizliği kontrolleri eklendi. Test/CI ve Android cihaz doğrulaması sonuçları ayrıca beklenmektedir.
- Ara APK/ZIP teslim edilmez.


## Stage 607 — Activity kapanışında model içe aktarma dosyası sahipliği
- Activity kapanırken bekleyen model staging dosyası artık UI thread üzerinden anında silinmez; içe aktarma worker'ı dosyayı hâlâ okuyor veya hedefe taşıyor olabilir.
- Model import executor durdurulur; daemon temizlik görevi executor'ın en fazla beş saniye içinde sonlanmasını bekler ve ancak worker durduysa bekleyen staging dosyasını siler.
- Worker çalışırken sonlanamazsa temizlik görevi dosyaya dokunmaz; aktif worker'ın iptal/hata temizliği kendi akışında kalır. Böylece kapanış ile dosya taşıma arasında yarış durumu azaltılır.
- Android kaynak sözleşme testine erken silmenin yapılmadığı ve temizliğin executor sonlanmasından sonra gerçekleştiği kontroller eklendi.
- Bu aşamada gerçek Android cihazda kapanış/kurulum yarışı testi yapılmış değildir; GitHub Actions sonuçları ayrıca izlenmelidir.
- Ara APK/ZIP teslim edilmez.


## Stage 608 — Model kullanımının aktarım ve kaldırma sırasında kilitlenmesi
- Android köprüsündeki model yükleme isteği, model içe aktarma veya kaldırma sürerken hem çağrı anında hem de model yürütücüsündeki görev çalışmaya başladığında reddedilir.
- Çevrimdışı yanıt üretimi de aynı işlem durumlarında başlatılmaz; görev kuyruğa girdikten sonra aktarım/kaldırma başlamışsa worker ikinci kontrolle üretimi durdurur.
- Böylece kullanıcı arayüzünden gelen gecikmiş veya eşzamanlı isteklerin değiştirilmekte/silinmekte olan model dosyasını kullanması önlenir. İşlem sürerken durum kullanıcıya busy olarak bildirilir.
- Android kaynak sözleşme testine yükleme ve üretim için işlem kilidi kontrolleri eklendi.
- CI ve Android cihaz doğrulaması ayrıca izlenmelidir; bu aşama fiziksel cihaz testi değildir.
- Ara APK/ZIP teslim edilmez.


## Stage 609 — İmzalı model kurulumu sonrası durum doğrulamasının yenilenmesi
- İmzalı model ve metadata çifti başarıyla yerleştirilip kurulum günlüğü kaldırıldıktan sonra kurulu model durumu otomatik yeniden incelenir.
- SHA-256 ve yayıncı imzası doğrulaması model içe aktarma yürütücüsünde yapılır; büyük model dosyasının yeniden taranması UI iş parçacığına taşınmaz.
- Arayüze önce kurulum sonucu, ardından yeniden doğrulanmış kurulu model durumu gönderilir; böylece başarılı kurulumdan sonra eski/eksik model durumu ekrandan kalkar.
- Kaynak sözleşme testi, yenilemenin yalnızca başarılı kurulum bildiriminden sonra çağrıldığını ve import worker bağlamında kaldığını denetler.
- CI ve fiziksel Android cihaz doğrulaması ayrıca izlenmelidir; bu aşama fiziksel cihaz testi değildir.
- Ara APK/ZIP teslim edilmez.


## Stage 610 — Yinelenen model güven doğrulamasının önlenmesi
- Stage 609'da Android yerel kurulum iş akışına eklenen otomatik model durumu yenilemesi korunurken, web arayüzünün başarı olayında yaptığı ikinci getModelStatus çağrısı kaldırıldı.
- Böylece model dosyasının SHA-256 ve yayıncı imzası taraması tek kez yürütülür; büyük dosyalarda gereksiz disk okuması ve CPU tüketimi azaltılır.
- Arayüz başarı mesajını göstermeye devam eder ve nihai kurulum durumunu Android'in tekil doğrulama olayıyla alır.
- Kaynak sözleşme testi, UI başarı dinleyicisinde ikinci tarama çağrısı bulunmadığını ve native kurulum worker'ında tek yenileme yapıldığını doğrular.
- CI ve fiziksel Android cihaz doğrulaması ayrıca izlenmelidir; bu aşama fiziksel cihaz testi değildir.
- Ara APK/ZIP teslim edilmez.


## Stage 612 — Güven durumu iptalinden sonra model yanıtının reddedilmesi
- Çevrimdışı model yanıtı oluşturma olayı, yanıt doğrulamasına başlamadan önce yayıncı doğrulama durumunu ve bekleyen doğrulanmış öğretmen bağlamını yeniden kontrol eder.
- Güven durumu iptal edilmiş veya bağlam kaybolmuşsa üretilen içerik kabul edilmez; arayüz güvenli ret mesajı gösterir ve bağlam temizlenir.
- Android kaynak sözleşme testine güven iptali/bağlam kaybı sonrası çıktı reddi regresyonu eklendi.
- Kaynak değişikliği CI tarafından doğrulanmayı bekler; gerçek Android build, emülatör ve fiziksel cihaz kabul testi bu kayıtla doğrulanmış sayılmaz.
- Ara APK/ZIP teslim edilmez.


## Stage 613 — Runtime unload sırasında öğretmen bağlamının temizlenmesi
- Çevrimdışı runtime için unloaded olayı geldiğinde bekleyen doğrulanmış öğretmen bağlamı temizlenir ve üretim UI durum bayrağı sıfırlanır.
- Gecikmiş generated olayı böylece temizlenmiş bağlam üzerinden doğrulama kapısına takılır; eski isteğin kaynaklı yanıtı kabul edilmez.
- Android kaynak sözleşme testi unload olayının bağlam ve üretim durumunu sıfırlamasını denetler.
- CI doğrulaması, Android derlemesi ve gerçek cihaz testleri ayrıca beklenmektedir.
- Ara APK/ZIP teslim edilmez.


## Stage 614 — Uygulama ön plana döndüğünde runtime durum eşitlemesi
- Activity yeniden ön plana geldiğinde WebView resume edilir ve güvenilir/aktif Activity koşulları sağlanıyorsa runtime durum sorgusu yeniden gönderilir.
- WebView görev kuyruğu üzerinden yapılan sorgu, uygulama kapanışı veya güvenilir olmayan ekran durumunda çalıştırılmaz.
- Android kaynak sözleşme testine lifecycle yeniden sorgusu ve güvenlik koşulları eklendi.
- CI, Android derleme ve fiziksel cihaz kabul testi ayrıca doğrulanmalıdır.
- Ara APK/ZIP teslim edilmez.


## Stage 615 — Meşgul runtime olaylarında eski bağlamın temizlenmesi
- Runtime busy olayları hata olaylarıyla aynı kontrol sıfırlama yoluna alınarak yükleme/üretim/kaldırma UI durumları temizlenir.
- Bekleyen teknik öğretmen bağlamı geçersiz kılınır; sonradan gelen generated olayı doğrulanmış bağlam olmadan kabul edilmez.
- Kaynak sözleşme regresyon testi eklendi.
- CI ve Android cihaz doğrulaması bekleniyor; ara paket teslim edilmez.


## Stage 616 — Native runtime hata toparlanması
- Model yükleme başarısızlığında kısmi motor için unload denemesi yapılır ve Activity motor referansı temizlenir.
- Inference üretim hatasında da motor kapatılır ve referans temizlenir; yeni denemeler temiz yaşam döngüsünden başlar.
- Generation single-flight AtomicBoolean finally içinde serbest bırakılmaya devam eder.
- Android kaynak sözleşme testleri bu temizleme davranışlarını kontrol eder.
- CI/Android cihaz doğrulaması henüz teyit edilmedi; ara paket yok.


## Stage 617 — Tekrarlı yüklemeye karşı koruma ve unload referans temizliği
- Executor içinde model zaten loaded ise ikinci initialization atlanır ve loaded durumu bildirilir.
- unload işleminde Activity engine referansı teardown denemesinden önce null yapılır; teardown hata verse de eski referans yeniden kullanılmaz.
- İki Android kaynak sözleşme regresyon testi eklendi.
- CI/cihaz doğrulaması henüz sonuçlanmadı.


## Stage 618 — Inference öncesi native engine referans tutarlılığı
- Inference çağrısında engine ve conversation referanslarının birlikte mevcut olması zorunlu hale getirildi.
- Tutarsız durumlarda güvenli şekilde inference reddedilir ve native hata toparlanma yolu devreye girer.
- Android kaynak regresyon testi eklendi.
- CI sonuçları ve cihaz doğrulaması beklenmektedir.


## Stage 619 — Activity kapanışında engine sahipliği
- Activity kapanışında native engine referansı hemen Activity alanından ayrılıyor.
- Serialized executor, yalnızca yakalanmış engine nesnesini kapatıyor; executor kabul etmezse best-effort doğrudan cleanup uygulanıyor.
- Kaynak regresyon testi eklendi; cihaz doğrulaması henüz yapılmadı.


## Stage 620 — Model görev kabulü ve unload guard
- Model kapatma çağrısı aktarım/kaldırma çakışmalarını başlangıçta ve queued worker içinde kontrol ediyor.
- Kapatma worker'ı shutdown ve trusted-origin durumlarını yeniden kontrol ediyor.
- Model yükleme görevi executor tarafından kabul edilmezse kullanıcıya hata bildirimi sağlanıyor.
- Kaynak regresyon testleri eklendi; CI ve cihaz doğrulaması bekleniyor.


## Stage 621 — Engine referans görünürlüğü
- Activity alanındaki native engine referansı worker ve Activity thread'leri arasındaki görünürlük için volatile olarak tanımlandı.
- Referansın güvenilir biçimde görünmesi, yaşam döngüsü kontrolü için gerekli temel Java memory visibility önlemini sağlar; tek başına thread-safety garantisi değildir.
- Kaynak regresyon testi eklendi; CI ve cihaz doğrulaması bekleniyor.


## Stage 622 — Native kaynakların bağımsız kapatılması
- Unload sırasında engine ve conversation referansları önce ayrılıyor.
- Conversation kapanış hatası engine kapatma girişimini engellemiyor; iki kapatma da deneniyor.
- İlk cleanup exception korunup iki kaynak için girişim tamamlandıktan sonra bildiriliyor.
- Kaynak regresyon testi eklendi; CI ve cihaz doğrulaması bekleniyor.



## Stage 623 — Inference öncesi model güveninin yeniden doğrulanması
- Native engine, yükleme sırasında doğrulanan model ve metadata dosyalarının referanslarını tutar.
- Her kaynaklı inference çağrısında native mesaj gönderiminden hemen önce güven kapısı yeniden çalıştırılır; model dosyası veya yayıncı doğrulaması artık geçerli değilse inference durdurulur.
- Güven doğrulaması başarısız olduğunda native conversation/engine kaynakları best-effort kapatılır ve model/metadata referansları unload sırasında temizlenir.
- Android kaynak sözleşme regresyon testi eklendi. CI/Android build/cihaz doğrulaması ayrıca beklenmelidir; ara APK/ZIP teslim edilmez.



## Stage 624 — Eşzamanlı güven taramalarında beklemeli kilit
- Process-wide trust gate, eşzamanlı taramaları fail-closed biçimde birbirini düşürmek yerine interruptible ReentrantLock ile sıralar.
- Kilit bekleme sırasında thread interrupt edilirse doğrulama reddedilir ve interrupt bayrağı korunur; tarama sırasında mevcut iptal kontrolleri devam eder.
- Ayrı verifier instance'larıyla eşzamanlı tarama testi, ikinci taramanın kilidi bekleyip sonra kendi doğrulamasını tamamlamasını kontrol edecek şekilde güncellendi.
- Kaynak sözleşme testine interruptible kilit ve unlock kontrolleri eklendi. CI/build/cihaz doğrulaması henüz beklenmektedir; ara paket sunulmaz.



## Stage 625 — Kumaş boyut değişimi (çekme) hesaplama adayı
- Formula Engine'e başlangıç boy/en ölçülerinden bağımsız boy ve en çekme oranları uygulayan teorik geometri hesabı eklendi.
- Nihai boy/en, başlangıç ve son alan ile alan değişim yüzdesi döndürülür.
- Giriş sınırları ve yüzde 100 altı çekme kontrolü; regresyon testleriyle kapsandı.
- Sonuç mühendislik adayıdır; test standardı, numune ve gerçek ölçüm değerlendirmesi yerine geçmez. CI ve Android entegrasyon doğrulaması beklenir.


## Stage 626 — Kumaş çekme hesabının uygulama arayüzüne bağlanması
- Kumaş boy/en çekme senaryosu hesaplama kataloğuna eklendi; dört giriş alanı UI form şemasında tanımlandı.
- Hesaplama motoru sonucu mevcut ortak hesaplama formu üzerinden gösterilecek şekilde bağlandı; varsayım ve uyarılar ortak sonuç panelinde korunur.
- Formula Engine katalog sözleşme testi yeni kimlikle eşitlendi.
- CI ve uygulama/cihaz doğrulaması beklenir; ara paket sunulmaz.


## Stage 627 — Kumaş boyut değişimi öğrenme modülü
- Akademi kataloğuna iki dersli kumaş boy/en çekmesi öğrenme taslağı eklendi: temel kavramlar ve teorik hesabı yorumlama.
- Ders hedefleri, çekme sözlüğü bağlantısı, ön koşul ve matematiksel örnek eklendi.
- Test prosedürü veya kabul limiti verilmeden ölçüm koşulları ve teorik/gerçek sonuç ayrımı vurgulandı.
- Akademi sözleşme testine yeni ders dizisi ve ön koşul/örnek kontrolü eklendi. CI doğrulaması beklenir.


## Stage 628 — Akademi ve sözlük bağlantı bütünlüğü
- Akademi derslerinde referans verilen sözlük terimlerinin katalogda bulunmasını kontrol eden ortak doğrulayıcı eklendi.
- Akademi katalogu yüklenirken sözlük bağlantıları doğrulanıyor; eksik terim bağlantısı uygulama katalog hatası olarak yakalanıyor.
- Pozitif, negatif ve boş bağlantı durumları için regresyon testleri eklendi.
- Eğitim içeriğinin teknik referanslara bağlantısında tutarlılık artırıldı; CI sonucu beklenmektedir.


## Stage 629 — Öğrenme konu haritası bütünlüğü
- Teknik Bilgi Merkezi öğrenme konu haritası için uç konu kimlikleri, boş açıklama, öz bağlantı ve yinelenen kenar doğrulaması eklendi.
- Ekran/katalog yüklenirken mevcut öğrenme ilişkileri makine ailesi eğitim indeksine karşı kontrol ediliyor.
- Harita bütünlüğü için olumlu ve negatif regresyon testleri eklendi.
- Harita kavramsal eğitim bağlantısı olarak kalır; operasyon akışı veya makine talimatı değildir.


## Stage 630 — Çevrimdışı uygulama önbelleği düzeltmesi
- Stage 628/629 doğrulama modülleri yerel uygulama bağımlılık ağacına eklendiği için Service Worker APP_FILES listesine dahil edildi.
- Çevrimdışı kabuk cache sürümü v43'ten v44'e yükseltildi; eski cache temizleme davranışı mevcut aktivasyon mekanizmasına bırakıldı.
- CI'da önceki koşuda bu iki yeni modülün önbellek listesinde eksik olduğu açıkça görüldü; bu aşamada düzeltildi.


## Stage 631 — Android test sınıfı kapsam onarımı
- OfflineAiModelTrustGateTest.kt içinde ek testlerin sınıf dışına taşmasına neden olan erken sınıf kapanışı düzeltildi.
- Aynı dosyadaki ek testler artık test sınıfının kapsamı içinde bulunuyor; Kotlin CI derlemesi ile doğrulama bekleniyor.


## Stage 632 — Android çevrimdışı model sözleşme testlerinin güncellenmesi
- CI günlüklerinde beş başarısız sözleşme testinin güncel Kotlin akışından geride kalmış metin beklentileri kullandığı doğrulandı; bunlar uygulama davranışı arızası olarak yorumlanmadı.
- İmzalı model çiftinin kurulumu için eski `newModelPlaced` beklentisi kaldırılarak işlem günlüğü, senkron yazım, atomik yerleştirme ve kurtarma akışı doğrulanıyor.
- Model kaldırma testinde eski UI olay sırası beklentisi, gerçek model-durumu ve runtime boşaltma olaylarına göre düzeltildi.
- Model güven kontrolündeki byte-count eşitsizliği ve bellek baskısı temizleme testlerinin kapsam sınırları mevcut uygulama koduyla hizalandı.
- Bu değişiklikler test sözleşmelerini günceller; Android cihazda gerçek model kurulumu veya çıkarım doğrulaması anlamına gelmez.


## Stage 633 — Çevrimdışı model CI sözleşme düzeltmeleri
- Backend CI'da kalan iki başarısızlığın üretim kodu arızası değil, güncel Kotlin akışından kopmuş kaynak sözleşmesi beklentileri olduğu günlüklerden doğrulandı.
- Model içe aktarma testinde UI bildiriminin `runOnUiThread` üzerinden yapıldığı yer doğru sırada kontrol edilecek şekilde güncellendi; güven durumu taramasının başarı bildirimi sonrasında model executor akışında sürdüğü korunuyor.
- Model hash testinde byte-count eşitliği, fail-closed `!=` kontrolü üzerinden doğrulanacak şekilde düzeltildi.
- Bu aşama yalnızca test sözleşmesi uyumudur; CI sonucu, Android derlemesi ve fiziksel cihaz doğrulaması ayrı takip edilir.


## Stage 634 — CI test sözleşmesi ince ayarı
- Stage 633 sonrası Backend CI'da tek kalan hata, test regex'inin başarı bildirimi satırını aradığı metin aralığının bildirimin hemen öncesinde bitmesinden kaynaklandı.
- Regex aralığı tüm kurulum fonksiyonunu kapsayacak şekilde düzeltildi; başarı bildiriminin `runOnUiThread` içinde bulunması ve güven durumu yenilemesinin bildirimden sonra gelmesi ayrı kontrollerle korunuyor.
- Model hash byte-count sözleşmesi Stage 633 düzeltmesiyle artık geçiyor.
- Android CI bu incelemede henüz tamamlanmadı; cihaz testi yapılmış sayılmaz.


## Stage 635 — Tekstil nem hesaplama modülü
- Formula Engine'e `moisture_regain_candidate` eklendi: koşullandırılmış kütle ile kuru kütleden su kütlesi, nem alma (regain) yüzdesi ve nem içeriği yüzdesi ayrı ayrı hesaplanır.
- Nem alma yüzdesinin kuru kütleyi, nem içeriğinin toplam koşullandırılmış kütleyi baz aldığı açıkça belirtilir; iki kavram karıştırılmaz.
- Formül arayüz şeması ve regresyon testleri eklendi. Kuru kütleden düşük koşullandırılmış kütle reddedilir.
- Bu modül yalnızca eğitim ve teorik hesap içindir; laboratuvar ölçümü veya standart prosedürün yerine geçmez.


## Stage 636 — Karışım bileşeni hesaplama ve Stage 635 CI düzeltmesi
- Stage 635 Backend CI incelemesinde tek başarısız testin formül kataloğu beklenen listesinde yeni `moisture_regain_candidate` kimliğinin unutulması olduğu doğrulandı. Üretim formül davranışı doğruydu; katalog sözleşmesi güncellendi.
- `blend_mass_candidate` için kullanıcı arayüzü alan şeması eklendi: toplam karışım kütlesi ve bileşen yüzdesi.
- Karışım hesabı regresyon testleri eklendi; bileşen kütlesi ve kalan kütle ayrı doğrulanıyor, sıfır veya yüzde 100 üzeri oran reddediliyor.
- Bu özellik yalnızca teorik/eğitsel hesap içindir; gerçek stok, üretim veya reçete kaydı tutmaz.


## Stage 637 — Üç bileşenli lif karışım hesaplama
- Formula Engine'e fiber_blend_candidate eklendi. Toplam teorik karışım kütlesi ile pamuk, polyester ve elastan yüzdelerinden ayrı bileşen kütleleri hesaplanır.
- Yüzdelerin toplamı yüzde 100 (±0,01 tolerans) değilse hesaplama reddedilir; negatif ve yüzde 100 üzeri bileşen oranları kabul edilmez.
- Hesaplama ekranına dört giriş alanı eklendi ve formül kataloğu sözleşmesi güncellendi.
- Regresyon testleri geçerli dağılımı ve hatalı toplam/negatif oran senaryolarını kapsar.
- Hesap teoriktir; nem, fire, proses kaybı veya gerçek üretim reçetesi yönetimi içermez.


## Stage 638 — İplik karışımı teorik maliyet simülasyonu
- yarn_blend_cost_candidate eklendi: pamuk/polyester/elastan yüzdeleri ve varsayımsal kg birim fiyatlarından bileşen kütleleri, malzeme maliyetleri, işleme maliyeti, toplam maliyet ve tahmini kg maliyeti hesaplanır.
- Yüzde toplamı yüzde 100 (±0,01 tolerans) olmalı; negatif fiyat ve maliyetler reddedilir.
- Hesaplama ekranına yeni simülasyon formu eklendi; para birimi kullanıcı girdileriyle aynı kabul edilir.
- Regresyon testleri geçerli maliyet dağılımı, eksik yüzde ve negatif fiyat durumlarını kapsar.
- Stage 637 kataloğundaki eksik fiber_blend_candidate kayıt hatası da düzeltilerek iki formül listFormulaIds kataloğuna eklendi.
- Vergi, fire, enerji, finansman, genel gider ve ticari iskonto kapsam dışıdır; gerçek maliyet/üretim kaydı tutulmaz.


## Stage 639 — Pamuk Ne ve iplik uzunluğu birleşik hesabı
- `cotton_ne_length_candidate` eklendi: Pamuk Ne değerinden Nm, Tex ve dtex dönüşümlerini, verilen iplik kütlesinden teorik km/metre uzunluğunu aynı işlemde üretir.
- Formül yalnızca pamuk Ne sistemi için adlandırıldı ve açıklama varsayımını açıkça belirtir; başka numara sistemleriyle karıştırılmaz.
- Hesaplama ekranına Ne ve kg giriş alanları bağlandı.
- Regresyon testleri dönüşüm/uzunluk sonuçlarını ve sıfır girişlerin reddini kapsar.
- Nem, büküm kaynaklı kütle farkı, proses kaybı ve ölçüm toleransları hesap dışında bırakıldı.


## Stage 640 — Kumaş ölçülerinden teorik alan ve kütle
- `fabric_dimensions_mass_candidate` eklendi. Kumaş eni (m), uzunluğu (m) ve gramajından toplam alan, teorik gram ve kilogram kütlesi hesaplanır.
- Hesaplama ekranına üç giriş alanı bağlandı; formül kataloğu ve regresyon sözleşmesi güncellendi.
- Testler 1,8 m × 50 m × 180 g/m² örneğinde 90 m² ve 16,2 kg sonucunu, ayrıca sıfır/negatif giriş reddini kapsar.
- Sabit gramaj ve dikdörtgen alan varsayılır; kenar kaybı, fire, nem, sarım ve ölçüm toleransları kapsam dışıdır.
- Bu eğitim amaçlı teorik tahmindir; gerçek üretim veya stok kaydı tutulmaz.


## Stage 641 — Çekme sonrası teorik gramaj ve kütle senaryosu
- `fabric_shrinkage_mass_candidate` eklendi. Başlangıç eni, boyu, gramajı ve ayrı boy/en çekme yüzdeleriyle başlangıç kütlesi, son ölçüler, son alan ve sabit kütle varsayımındaki teorik son gramaj hesaplanır.
- Çekme sonrası kumaş kütlesinin sabit kaldığı varsayılır; alan küçüldüğü için teorik g/m² artar. Fire, nem değişimi ve terbiye kaynaklı kütle değişimi dahil değildir.
- Hesaplama ekranı, formül kataloğu ve regresyon testleri güncellendi.
- Test örneği: 2 m × 10 m, 200 g/m²; %5 en ve %10 boy çekmesiyle 4 kg başlangıç kütlesi, 17,1 m² son alan ve yaklaşık 233,92 g/m² son gramaj.
- Yalnızca eğitim/simülasyon amaçlıdır; gerçek kalite veya üretim kaydı oluşturmaz.


## Stage 642 — Dokuma kumaşta çözgü/atkı iplik kütlesi ve teorik gramaj
- `woven_fabric_yarn_mass_candidate` eklendi. Kumaş alanı, çözgü/atkı sıklığı (iplik/cm), çözgü/atkı iplik inceliği (Tex) ve ayrı kıvrım yüzdelerinden çözgü, atkı, toplam iplik kütlesi ve teorik g/m² hesaplanır.
- Tex, g/km kabul edilir. Ne gibi farklı numara sistemleri önce mevcut dönüşüm hesaplamasıyla Tex'e çevrilmelidir.
- Hesaplama ekranına yedi giriş alanı eklendi; formül kataloğu ve regresyon testleri güncellendi.
- Örnek senaryo: 10 m², 30 çözgü/cm, 25 atkı/cm, 20 Tex çözgü, 24 Tex atkı, %8 çözgü ve %5 atkı kıvrımı → 0,648 kg çözgü, 0,630 kg atkı, 1,278 kg toplam ve 127,8 g/m² teorik gramaj.
- Kenar iplikleri, haşıl, kaplama, nem, fire ve proses kayıpları kapsam dışıdır; bu araç eğitim/simülasyon içindir ve gerçek üretim kaydı tutmaz.

## Stage 641 — CI regresyon düzeltme notu
- CI incelemesinde nem hesabı switch dalının yanlışlıkla lif karışımı kimliğiyle eşleştirildiği ve Stage 641 alan testinde kayan nokta eşitliğinin katı karşılaştırıldığı görüldü.
- Nem hesabı yalnızca `moisture_regain_candidate` kimliğine bağlandı; alan regresyonu sayısal toleransla karşılaştırılacak şekilde düzeltildi.
- Bu düzeltmeler Stage 642 değişiklikleriyle birlikte gönderildi; yeni CI koşusu ayrıca izlenmelidir.

## Stage 643 — Örme kumaş ilmek yapısı ve teorik gramaj
- `knit_fabric_yarn_mass_candidate` eklendi. Alan, çubuk sıklığı (ilmek/cm), sıra sıklığı (ilmek/cm), ilmek iplik uzunluğu (mm/ilmek) ve iplik Tex değerinden teorik ilmek sayısı, toplam iplik uzunluğu, iplik kütlesi ve g/m² hesaplanır.
- Örnek: 1 m², 12 çubuk/cm, 18 sıra/cm, 2,8 mm/ilmek ve 20 Tex → 2.160.000 ilmek, 6.048 m iplik, 0,12096 kg ve 120,96 g/m² teorik gramaj.
- Hesap homojen ilmek dağılımı ve dikdörtgen alan varsayar; desen farkı, kenar bölgeleri, iplik gerginliği, elastik geri toplama, terbiye, nem ve fire dahil değildir.
- Hesaplama ekranı, formül kataloğu ve regresyon testleri güncellendi. Yalnızca eğitim/simülasyon içindir; gerçek üretim kaydı tutmaz.


## Stage 644 — Dokuma ve örme kumaş hesaplama modellerinin karşılaştırılması
- Hesaplamalar ekranına dokuma/örme modellerini yan yana açıklayan erişilebilir karşılaştırma tablosu eklendi.
- Karşılaştırma; yapı girdilerini, iplik uzunluğu yaklaşımını, Tex kullanımını, teorik çıktıları ve temel varsayımları ayırır.
- Kullanıcıya farklı yapı modellerinin girdilerinin doğrudan birbirinin yerine kullanılamayacağı ve sonuçların teorik olduğu açıkça belirtilir.
- Gerçek üretim, kalite, stok veya proses kaydı eklenmemiştir.


## Stage 645 — Tex tabanlı ortak iplik inceliği dönüşümü
- `yarn_linear_density_conversion_candidate` eklendi; kullanıcı Tex değerini tek giriş olarak vererek denye, dtex, Nm ve pamuk Ne karşılıklarını alabilir.
- Ortak referans Tex üzerinden dönüşüm katsayıları kullanılır: denye = Tex × 9, dtex = Tex × 10, Nm = 1000/Tex ve pamuk Ne = 590,5/Tex.
- Pamuk Ne'nin lif/sistem bağımlı bir numaralandırma olduğu ve karışım ipliklerde ticari etiketle otomatik eşdeğer kabul edilmemesi gerektiği sonuç varsayımlarında belirtilir.
- Formül kataloğu, hesaplama ekranı ve pozitif/sonlu giriş regresyon testleri güncellendi.
- Bu hesaplama teknik eğitim ve teorik dönüşüm içindir; gerçek üretim veya kalite kaydı oluşturmaz.


## Stage 646 — İplik büküm faktörü ve TPM/TPI ilişkisi
- `yarn_twist_factor_candidate` eklendi. Tex ve TPM girdilerinden TPI ve metrik büküm faktörü hesaplanır.
- Kullanılan dönüşümler: TPI = TPM / 39,3700787402; metrik büküm faktörü αm = TPM × √Tex / 1000.
- Formülün katsayı konvansiyonu ve birim ölçeğinin kaynaklar arasında değişebileceği açıklanır. Büküm faktörünün mukavemet veya kaliteyi tek başına tahmin etmediği özellikle belirtilir.
- Hesaplama ekranı, formül kataloğu ve pozitif/sonlu giriş regresyon testleri güncellendi.
- Araç eğitim amaçlı teorik hesaplamadır; gerçek makine ayarı, üretim kontrolü veya kalite kaydı değildir.


## Stage 647 — Büküm kısalması ve etkin iplik inceliği
- `yarn_twist_contraction_candidate` eklendi. Büküm öncesi uzunluk, Tex ve ölçülmüş/varsayılan uzunluk kısalması yüzdesinden teorik son uzunluk, kütle ve etkin Tex hesaplanır.
- Kütlenin sabit kaldığı varsayımıyla etkin Tex = başlangıç Tex / (1 − kısalma oranı) olarak hesaplanır.
- Kısalmanın TPM'den evrensel biçimde türetilemeyeceği; lif, iplik yapısı, büküm yönü, gerilim ve proses koşullarına bağlı olduğu özellikle belirtilir.
- Stage 646 incelemesinde büküm faktörü dalının Tex dönüşümü dalıyla yanlışlıkla aynı switch etiketine bağlandığı fark edildi. Formül dağıtımı ayrıştırıldı ve ayrı regresyon testi eklendi.
- Hesaplama ekranı, formül kataloğu ve geçersiz giriş testleri güncellendi. Araç teorik eğitim içindir; üretim/kalite kaydı tutmaz.


## Stage 648 — S/Z büküm yönü ve formül yönlendirme düzeltmesi
- Önceki aşamaların regresyon kontrolünde `yarn_twist_factor_candidate` ile `yarn_twist_contraction_candidate` hesaplarının aynı switch dalına bağlandığı ve kontraksiyon hesabının yanlış sonuç döndürdüğü tespit edildi. İki formül ayrı dallara ayrıldı.
- `listFormulaIds()` kataloğuna Stage 646/647'de eklenen Tex dönüşümü, büküm faktörü ve büküm kısalması formülleri ile yeni S/Z yön formülü dahil edildi.
- `yarn_twist_direction_candidate` ile S/Z seçimi ve TPM'nin işaretli gösterimi eklendi. Bu projedeki sayısal gösterimde S pozitif, Z negatif kabul edilir; işaretleme yalnızca yazılımsal referanstır.
- Hesaplama ekranının genel form yapısı, metinsel seçenek listesi (select) alanlarını da destekleyecek biçimde genişletildi. Sayısal alanlar mevcut davranışını korur.
- Büküm yönü referansı, katlı ipliğin bileşik bükümünü veya büküm kaybını tahmin etmez; numune ve teknik dokümanla doğrulama gerekir.
- Kontraksiyon dağıtımı, kütle korunumu, S/Z işaretleri ve geçersiz girişler için regresyon testleri eklendi. Bu modüller eğitim ve teorik karşılaştırma içindir; gerçek fabrika operasyonu/kalite kaydı tutmaz.
