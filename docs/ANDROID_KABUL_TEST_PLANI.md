# BURTEKS-AI Android kabul ve cihaz testi planı

## CI'da otomatik doğrulananlar

- Java 17 + Android SDK 35 + Gradle 8.9 ile debug APK ve imzasız release APK derlemesi.
- Her iki APK'de paket adı, versionCode ve temel yerel uygulama asset'lerinin doğrulanması.
- CI'daki imzasız release APK dağıtım paketi değildir; nihai imzalama ve cihaz kabul testleri ayrıca tamamlanmalıdır.
- APK paket adı, versionCode ve uygulama dosyalarının APK içine kopyalanması.
- Node tabanlı çekirdek, API, yerel bilgi deposu ve ekran sözleşme testleri.
- Android WebView güvenlik ayarları, appassets origin kısıtı ve Activity yaşam döngüsü sözleşmeleri.

## Gerçek cihazda yapılması gerekenler

Bu maddeler henüz gerçek cihazda çalıştırılmış olarak kabul edilmez. Nihai kararlı sürümden önce fiziksel cihaz veya emülatörde doğrulanmalıdır.

1. Uygulama ilk açılışta ana sayfayı yükler ve sürüm bilgisini gösterir.
2. İnternet bağlantısı kapalıyken uygulama ve Formula Engine ekranı açılır.
3. Beş temel hesaplama ve diğer Formula Engine adayları geçerli girişlerde sonuç üretir.
4. Boş, metin, negatif ve sınır dışı girişlerde kullanıcıya anlaşılır hata gösterilir.
5. Akademi taslak dersi, kısa sınav ve geçici yetkinlik önerisi çalışır.
6. Teknik kaynak ve iddia taslakları eklenir; yeni iddialar UNVERIFIED kalır.
7. Makine referansı taslağı kaydedilir; kontrol/setpoint alanları kabul edilmez.
8. JSON yedeği Android dosya seçicisiyle dışa aktarılır ve içe alınır.
9. İçe alınan kayıtlar UNVERIFIED durumuna düşürülür.
10. Kullanıcı onayıyla tüm yerel taslaklar temizlenir.
11. Android geri tuşu ekran geçmişinde çalışır; uygulamadan çıkış davranışı tutarlıdır.
12. Ekran döndürme ve Activity yeniden oluşturma sonrası gezinme durumu korunur.
13. Durum çubuğu, gezinme çubuğu, ekran kesikleri ve klavye görünümünde içerik örtüşmez.
14. Harici URL gezinmesi engellenir; uygulama yalnızca yerel appassets origin'ini kullanır.
15. Teknik terimler sözlüğünde arama ve kategori filtresi birlikte kullanılır; 26 taslak terim DRAFT gösterilir ve AI öğretmen kanıtı olarak kullanılmaz.
16. Sözlükte Türkçe terim ve İngilizce diğer ad araması yapılır; kategori değiştirildiğinde sonuçlar güncellenir.
17. Textile Academy değer zinciri kursunun dört dersinde ilişkili sözlük terimleri görünür; tüm terimler açıldığında DRAFT uyarısı korunur.
18. Academy dersindeki bir sözlük terimine dokunulduğunda Teknik Bilgi Merkezi açılır ve seçilen terim/kategori araması otomatik doldurulur.
19. Ders tamamlandı işareti cihazda kalıcıdır; uygulama yeniden açıldığında korunur ve kullanıcı tarafından geri alınabilir.
20. Yerel öğrenme ilerlemesi sıfırlanabilir; hiçbir ilerleme sunucuya veya çalışan performans kaydına gönderilmez.
21. Android depolama erişimi kısıtlandığında Akademi ekranı kapanmaz; ilerleme kaydetme/sıfırlama hatası kullanıcıya bildirilir.
22. Academy ilerleme JSON yedeği oluşturulur, kopyalanıp geri yüklenir; bozuk, bilinmeyen veya fazla büyük yedek mevcut ilerlemeyi değiştirmez.
23. Eski uygulama sürümünden kalmış uygulama-alt-dizin service worker kaydı varsa yeni sürüm eski kaydı ve v1 cache'ini temizler; uygulama yeni üst dizin service worker'ıyla çevrimdışı açılır.
24. Geçerli Academy yedeği geri yüklenmeden önce mevcut ilerlemenin değiştirileceği onayı görünür; İptal seçildiğinde ilerleme aynen korunur.
25. Yedek oluşturulduğunda JSON alanı odaklanır ve metin seçilir; Android klavye/bağlam menüsü üzerinden kopyalanıp başka yerde saklanabilir.
26. Ders tamamlama işaretleri uygulama kapatılıp yeniden açıldığında korunur; yeni uygulama oturumu ve yeniden oluşturulan ilerleme deposu aynı sonuçları yükler.
27. Yedek geri yüklendikten sonra ders düğmeleri, ders sayıları ve kurs ilerleme çubukları hemen güncellenir; uygulama yeniden açıldığında da aynı ilerleme korunur.
28. Ana ekrandaki sürüm etiketi 0.3.25-dev gösterir; Android uygulama bilgisi versionCode 20 olarak görünür.
29. WebView yalnızca uygulama ekranı yolunda gezinmeye izin verir; uygulama dışı yerel yollar ve güvenilmeyen sayfalardan dosya seçici çağrısı reddedilir.
30. TalkBack ile ders tamamlama düğmeleri ve kurs ilerleme çubukları anlaşılır adlarla okunur; klavye odak çerçevesi görünür ve azaltılmış hareket tercihi korunur.
29. Uygulama arka plana alınıp tekrar açıldığında WebView duraklatma/devam davranışıyla sorunsuz çalışır; ekran ve yerel ilerleme kaybolmaz.
30. Ekran döndürme ve sistem tarafından Activity yeniden oluşturma sonrasında WebView gezinme durumu geri yüklenir; boş veya çift açılmış ekran oluşmaz.
31. Dosya seçici açıkken kullanıcı işlemi iptal ederse bekleyen seçim çağrısı güvenli biçimde kapatılır; sonraki dosya seçimi çalışmaya devam eder.
32. Uygulama kapatılırken WebView yüklemesi durur, WebView kaynağı serbest bırakılır ve bekleyen dosya/aktarımı callback'leri temizlenir.

33. Uçak modu/çevrimdışı durumda ana sayfa, Akademi dersleri, sözlük ve teknik hesaplama modülleri açılır; gerekli yerel JavaScript ve CSS kaynakları önbellekten yüklenir.
34. Yeni uygulama sürümünde önbelleğe alınması gereken bir kaynak eksikse uygulama eski/yarım bir kabukla sessizce devam etmez; güncelleme ve tekrar açılış davranışı kontrol edilir.
35. Android APK içindeki `assets/www/app`, `assets/www/core` ve üst dizindeki service worker kaynakları güncel web kaynaklarıyla eşleşir.
36. WebView güvenilir uygulama yolunda yalnızca `assets/www/app` altındaki geçerli yol segmentlerini açar; `..` içeren yol segmentleri, farklı portlar ve uygulama dışı yollar engellenir.

37. Yerel teknik taslak kaydı sırasında depolama alanı dolu/erişilemez olduğunda önceki kayıtlar korunur; hata kullanıcıya gösterilir.
38. Bozuk veya şema dışı bir `replace` yedeği içe aktarıldığında mevcut teknik taslaklar silinmez.
39. Yerel taslakları temizleme işlemi depolama hatası nedeniyle başarısız olursa önceki taslaklar korunur ve hata kullanıcıya bildirilir.
40. Yerel taslaklar okunamadığında uygulama boş depo varsaymaz veya mevcut veriyi üzerine yazmaz; okuma hatası kullanıcıya bildirilir.

41. Akademi ilerlemesi depodan okunamadığında ders tamamlama ve temizleme kontrolleri devre dışı kalır; uygulama boş ilerleme varmış gibi davranmaz ve geçerli yedek içe aktarma seçeneği açık kalır.
42. Akademi yedeği geri yüklenirken depolama yazma hatası oluşursa önceki ders ilerlemesi korunur; hata mesajı gösterilir ve uygulama yeniden açıldığında önceki ilerleme okunabilir.
43. Bozuk Akademi ilerleme verisi otomatik olarak boş veriyle üzerine yazılmaz; kullanıcı geçerli yedekle onarım yapabilir.


44. Akademi ilerleme yedeği teknik bilgi taslakları içe aktarma alanına verildiğinde biçim/sürüm kontrolüyle reddedilir; mevcut teknik taslaklar korunur.
45. Teknik bilgi taslak yedeği Akademi ilerleme geri yükleme alanına verildiğinde reddedilir; mevcut ders ilerlemesi korunur.
46. Uygulama güncellemesinden sonra aynı uygulama verisi korunarak teknik taslaklar ve Akademi ilerlemesi ayrı ayrı yeniden açılır; her iki veri kümesinin biçimi ve içerik bütünlüğü doğrulanır. Bu kontrol fiziksel Android cihazda yapılmadan tamamlandı sayılmaz.
47. Uygulama yeniden başlatıldıktan sonra yerel teknik taslaklar kaynak bağlantılarıyla, doğrulanmamış statüsü korunarak yüklenir; Akademi ders ilerlemesi yalnızca bilinen ders kimlikleriyle yüklenir.
48. Eski sürümden alınan schemaVersion alanı bulunmayan teknik taslak JSON yedeği içe aktarılır; ilk kayıt v1 biçimine yükseltilir, kaynak ve iddialar korunur.


48. Önceki uygulama sürümünden kalan `schemaVersion` alanı bulunmayan yerel teknik taslak verisi açılır; kaynak ve iddialar kaybolmadan yüklenir.
49. Eski yerel taslakta `machineReferences` alanı bulunmuyorsa güvenli boş listeye geçirilir; ilk başarılı kayıt sonrasında veri `schemaVersion: 1` ile saklanır.
50. Tanınmayan ileri şema sürümüne sahip yerel taslak verisi açılırken hata bildirilir; uygulama veriyi boş veriyle veya yeni şemayla üzerine yazmaz.
51. Şema geçişi sonrasında teknik iddialar `UNVERIFIED` kalır; geçiş işlemi doğrulama statüsü veya kaynak bağlantılarını yükseltmez/değiştirmez.

## Yayın öncesi kapatma koşulları

- Yukarıdaki gerçek cihaz testlerinin kaydedilmiş sonuçları.
- Kaynak kataloğu ve ders içeriklerinin yetkili teknik incelemesi.
- AI model sağlayıcısı ve sunucu veri deposu bağlanacaksa ayrı güvenlik, gizlilik ve kimlik doğrulama incelemesi.
- Nihai sürüm numarası, versionCode artışı ve imzalama stratejisi.
- Nihai paket dışında ara APK/ZIP teslim edilmemesi.


52. Geçerli teknik taslak yedeği içe aktarılırken yerel depolama yazma hatası oluşturulur; mevcut teknik kaynak ve iddialar değişmeden kalır.
53. Geçerli Akademi yedeği geri yüklenirken yerel depolama yazma hatası oluşturulur; mevcut ders ilerlemesi korunur.
54. Akademi ilerlemesi temizlenirken yerel depolama kaldırma hatası oluşturulur; önceki ders ilerlemesi yeniden açılışta korunur.

55. Eğitim amaçlı teknik taslak yedeği UTF-8 bayt cinsinden 2 MB sınırını aşarsa içe aktarma reddedilir; mevcut kayıtlar korunur. Çok baytlı karakterler sınır hesabında doğru sayılır.

56. Teknik taslak yedeğinde kaynak, iddia veya makine referansı kimliği yineleniyorsa hem merge hem replace içe aktarma reddedilir; yinelenen kayıtlar sessizce birleştirilmez ve mevcut tüm taslaklar korunur.


57. Teknik taslak yedeği içe aktarılırken bir iddianın, makine referansının veya makine bileşeninin kaynak listesinde bulunmayan kaynak kimliği varsa hem merge hem replace reddedilir; mevcut taslakların tamamı değişmeden kalır.

58. Bir makine referansında aynı componentId iki kez kullanılmışsa yedek içe aktarma hem merge hem replace modunda reddedilir; kayıtlar sessizce birleştirilmez ve mevcut taslaklar korunur.


59. Harici teknik taslak yedeği içinde iddia veya makine referansı REVIEWED ve reviewer bilgileriyle işaretlenmiş olsa bile içe aktarma bunları UNVERIFIED durumuna indirir; inceleyen kişi/tarih alanları ve bileşenlere eklenmiş sahte inceleme metadata'sı korunmaz.


60. Yerel teknik taslak depolamasında JSON biçimi geçerli olsa bile kök değer null/dizi/sayı ise veya kaynak, iddia ya da makine referansı listeleri dizi değilse yükleme reddedilir; depodaki ham veri otomatik olarak boş veriyle değiştirilmez.
61. Yerel teknik taslak kayıt listelerinde null kayıt bulunursa yükleme reddedilir; uygulama mevcut ham veriyi üzerine yazmaz ve yedek dışa aktarma hatayı görünür kılar.
62. Harici teknik taslak yedeğinde kaynak, iddia veya makine referansı listeleri bozuksa ya da listelerde null kayıt varsa hem merge hem replace reddedilir; önceki teknik taslak yedeği birebir korunur.


63. Aynı cihaz depolamasında Akademi ilerlemesi ve teknik taslaklar birlikte varken uygulama/store yeniden oluşturulur; iki veri kümesi ayrı anahtarlarından doğru yüklenir. Teknik taslakları temizleme veya teknik taslak yedeğini geri yükleme işlemi Akademi ilerlemesini değiştirmemelidir.

64. Eski sürümden kalan `schemaVersion` alanı olmayan teknik taslak verisi ilk başarılı kayıtta v1 şemasına yükseltilir; kaynaklar, iddialar, makine referansları ve kaynak bağlantıları korunur.
65. Akademi ilerleme verisi bilinmeyen ileri bir şema sürümündeyse yükleme ve yeni tamamlama kaydı reddedilir; orijinal depolama içeriği değiştirilmez ve geçerli yedekle onarım yolu açık kalır.
66. Service worker güncellemesi yalnızca `burteks-ai-shell-` önbellek alanındaki eski uygulama kabuklarını siler; aynı CacheStorage içindeki başka uygulama önbellekleri ve localStorage içindeki Akademi/teknik taslak verileri korunur. Bu davranışın cihaz kabulü fiziksel Android testinde ayrıca doğrulanır.


67. Yeni service worker kurulumu sırasında uygulama kabuğunun tüm zorunlu dosyaları önbelleğe alınmadan yeni worker etkinleşmez; çevrimdışı açılış için ana HTML, Akademi ilerleme modülü ve teknik taslak deposu dosyaları yeni cache içinde bulunur.

68. Yeni service worker etkinleştiğinde yalnızca eski `burteks-ai-shell-` cache sürümleri silinir; geçerli sürüm, başka uygulamaların cache alanları ve cihazdaki localStorage eğitim verileri korunur. Güncelleme sonrası çevrimdışı açılış ve mevcut ders/taslak verileri fiziksel Android cihazda ayrıca doğrulanır.


69. Service worker yeni uygulama sürümünü kurarken zorunlu dosyalardan biri indirilemez/önbelleğe alınamazsa install işlemi başarısız olur; yeni worker `skipWaiting` çağrısıyla etkinleşmez ve önceki çalışan sürüm kullanılabilir kalır. Bu davranış çevrimdışı/hatalı ağ koşulunu taklit eden testle ve fiziksel Android cihazda ayrıca doğrulanır.

70. Uygulama güncellemesi ve yeniden başlatma sonrasında `burteks-ai:academy-progress:v1` ile `burteks-ai.knowledge.drafts.v1` anahtarları ve içerikleri korunur; Akademi tamamlanan ders kimlikleri, teknik taslak kaynak bağlantıları ve UNVERIFIED durumu değişmez. Test aynı uygulama verisi korunarak fiziksel Android cihazda yapılır; uygulama verisini temizleme veya kaldırıp yeniden kurma bu testin parçası değildir.


71. Çevrimdışı uygulama kabuğu dosyası GET isteğiyle istendiğinde service worker önbellekteki yanıtı kullanır; aynı istek için ağ isteği başlatılmaz. Bu davranış çevrimdışı modül yükleme senaryosunda doğrulanır.

72. GET isteği önbellekte bulunmuyorsa service worker ağ yanıtına geri döner; istek URL'si değiştirilmeden iletilir ve uygulamanın önbellek dışı kaynakları normal ağ akışını kullanır.

73. POST ve diğer GET dışı istekler service worker tarafından yakalanıp önbellek yanıtına dönüştürülmez; istek uygulamanın normal ağ davranışına bırakılır. Bu kontrol API/gelecekteki entegrasyon isteklerinin cache-first akışına karışmadığını doğrular.


74. Service worker GET isteğini yalnızca `burteks-ai-shell-v6` uygulama kabuğu cache alanında arar; CacheStorage genelinde arama yapmaz. Aynı URL başka uygulama cache'inde bulunsa bile BURTEKS-AI yanıtı başka uygulamanın içeriğiyle değiştirilmemelidir.

75. BURTEKS-AI cache alanında GET yanıtı yoksa istek aynı URL ile ağa yönlendirilir; başka cache alanlarındaki eşleşmeler kullanılmaz. Fiziksel Android kabulünde başka bir cache alanına aynı URL için farklı içerik koyularak izolasyon ayrıca doğrulanır.


76. Uygulama cache alanı açılamaz veya cache okuma işlemi hata verirse service worker çevrimiçi GET isteğini aynı URL ile ağa yönlendirir; cache altyapısındaki hata uygulamanın çevrimiçi erişimini tek başına kesmemelidir. Ağ bağlantısı yoksa ağ isteğinin başarısız olması normaldir; bu test çevrimiçi hata toleransını doğrular.


77. BURTEKS-AI v6 cache alanı başarıyla açılsa bile ilgili GET isteği için `cache.match()` hata verirse service worker aynı URL ile ağ yedeğine geçer; cache eşleşme hatası çevrimiçi isteği kesmemelidir.


78. Service worker `APP_FILES` listesinde yer alan tüm uygulama kabuğu yolları birbirinden farklı, uygulama köküne göreli ve mevcut dosyalara karşılık gelmelidir; eksik veya yinelenen yol uygulama güncellemesi öncesi testte yakalanmalıdır.


79. Ana uygulama giriş modülünden başlayan yerel JavaScript/ESM import zincirindeki tüm dosyalar service worker `APP_FILES` önbellek listesinde bulunmalıdır; yeni bir yerel modül eklenip precache listesine eklenmezse otomatik test başarısız olmalıdır.


80. Ana uygulama HTML dosyasının yerel `href` ve `src` kaynaklarının tamamı service worker `APP_FILES` listesinde bulunmalıdır; sayfaya eklenen yeni bir stil, betik, ikon veya manifest kaynağı çevrimdışı önbelleğe alınmadan bırakılmamalıdır.


81. Android `syncWebAssets` görevi, service worker `APP_FILES` listesindeki tüm uygulama ve çekirdek dosyalarını doğru `assets/www/app` ve `assets/www/core` konumlarına kopyalamalı; kök service worker da `assets/www/service-worker.js` konumuna aktarılmalıdır. WebViewAssetLoader başlangıç adresi bu paket yapısıyla eşleşmelidir.

82. Android WebView içinde DOM storage açık olmalı; uygulama yeniden oluşturma/normal yaşam döngüsü sırasında WebView durumu kaydedilip geri yüklenmelidir. Uygulama kodu Akademi ilerlemesi ve teknik taslaklar için iki ayrı localStorage anahtarı kullanmalı; normal yaşam döngüsünde WebView depolaması temizlenmemelidir. Bu sözleşme testi fiziksel cihaz testinin yerine geçmez.

83. Android debug/release derleme ve APK içerik denetimi, uygulama kabuğunun paket içindeki dosya yollarını doğrulamalıdır. Fiziksel cihazda yeniden başlatma, güncelleme ve verilerin korunması ayrıca kaydedilmelidir.


84. Android WebView service worker kullanımı destekleniyorsa ServiceWorkerControllerCompat istemcisi herhangi bir WebView oluşturulup sayfa yüklenmeden önce kurulmalıdır; SERVICE_WORKER_BASIC_USAGE ve SERVICE_WORKER_SHOULD_INTERCEPT_REQUEST özellikleri kontrol edilmelidir.

85. Service worker tarafından istenen /assets/www/app/, /assets/www/core/ ve /assets/www/service-worker.js dosyaları yalnızca doğrulanmış appassets.androidplatform.net HTTPS kökünde WebViewAssetLoader üzerinden karşılanmalıdır. Güvenilmeyen URI'ler yerel asset yanıtı almamalıdır. Çevrimdışı ilk kurulum ve güncelleme davranışı fiziksel Android cihazda ayrıca doğrulanmalıdır.


86. Android CI hem debug hem release APK içeriğini service worker APP_FILES manifestindeki her app/core dosyası için doğrulamalıdır; APK'da bulunmayan tek bir dosya derleme kabulünü başarısız kılmalıdır. Kök service-worker.js dosyası da ayrıca pakette bulunmalıdır.


87. Android başlangıç sayfası, göreli service-worker.js kayıt adresi ve varsayılan service worker scope'u aynı appassets.androidplatform.net/assets/www/ kökünde çözülmelidir. APP_FILES içindeki her app/core yolu bu scope altında kalmalı; farklı origin veya scope dışına çıkan bir dosya CI testinde reddedilmelidir.


88. Android WebViewAssetLoader, HTML module betikleri ve service worker JavaScript dosyaları için JavaScript MIME türünü açıkça döndürmelidir; .js ve .mjs dosyaları text/javascript olarak sunulmalıdır.
89. PWA web manifest dosyası application/manifest+json, JSON dosyaları application/json MIME türüyle sunulmalıdır; gerçek WebView üzerinde modül yükleme ve manifest algılama ayrıca fiziksel cihazda doğrulanmalıdır.


90. Android WebViewAssetLoader, JavaScript modülleri (.js/.mjs), PWA web manifest ve JSON metin dosyalarını UTF-8 kodlamasıyla sunmalıdır; Türkçe karakter içeren eğitim kataloğu modül yanıtında bozulma olmamalıdır.


91. Android MIME sözleşme testi, Kotlin when dallarının blok biçiminde yazılmasını kabul etmeli ve her uzantı dalında MIME atamasını ayrı ayrı doğrulamalıdır. Test biçimsel satır düzenine değil, gerçek MIME davranışına bağlanmalıdır.


92. Android WebView yerel asset yükleyicisi HTML/HTM için text/html, CSS için text/css ve SVG için image/svg+xml türlerini de açıkça atamalı; uygulama kabuğu, stil ve ikon yanıtlarının MIME türü cihazın uzantı tahminine bağlı kalmamalıdır.


93. Debug ve release APK'larında her APP_FILES varlığı ve service-worker.js tam bir kez bulunmalıdır; eksik veya yinelenen ZIP girdileri paket kabulünü başarısız kılmalıdır.


94. Android web varlıkları paketlenmeden önce Gradle Sync göreviyle kaynak klasörlerden hedef assets/www ağacına kopyalanmalıdır; Sync görevi eski kaynakta artık bulunmayan varlıkları hedefte bırakmamalı ve preBuild öncesinde çalışmalıdır.


95. Android teknik taslak yedeği dışa aktarma köprüsü 2 MB içerik sınırı, güvenilir uygulama origin kontrolü, güvenli dosya adı, kullanıcı tarafından seçilen ACTION_CREATE_DOCUMENT hedefi ve UTF-8 yazımıyla sınırlandırılmalıdır. Dosya seçici yalnızca güvenilir uygulama sayfasından açılmalı; içe aktarma tarafında da 2 MB sınırı ve mevcut şema doğrulaması korunmalıdır.


96. Teknik bilgi yedeği içe aktarma alanı yalnızca application/json ve .json dosyalarını seçime sunmalı; Android dosya seçicisi güvenilir uygulama origin'inden açılmalı, 2 MB sınırı dosya okunmadan önce uygulanmalı ve gereksiz geniş depolama/medya izinleri istenmemelidir.


97. Android yedek dışa aktarma sınırı karakter sayısıyla değil UTF-8 bayt sayısıyla uygulanmalıdır; dışa aktarma ve uygulama içe aktarma dosya sınırı aynı 2.000.000 bayt olmalı ve boyut kontrolünden geçen UTF-8 bayt dizisi dosyaya aynen yazılmalıdır.


98. Android yedek dışa aktarma dosya seçicisi için aynı anda yalnızca bir bekleyen istek bulunmalıdır; önceki kullanıcı seçimi/iptali veya başlatma hatası bekleyen durumu temizlemeden ikinci dışa aktarma başlatılmamalıdır. Activity kapanırken bekleyen yedek içeriği temizlenmelidir.


99. Android yedek dışa aktarma tamamlandığında uygulama başarı, kullanıcı iptali ve dosyaya yazma hatasını birbirinden ayırarak göstermelidir. Yerel JavaScript olayı yalnızca sabit durum kodları taşımalı; dinamik içerik script içine eklenmemeli ve sonuç yalnızca güvenilir uygulama origin'inde yayınlanmalıdır.


100. UTF-8 yedek verisi 2.000.000 bayt sınırını aşarsa Android köprüsü dosya seçiciyi açmamalı; güvenilir uygulama origin'inde kullanıcıya sabit hata durumu bildirmelidir.


101. Uygulama kabuğundaki APP_CONFIG.version, Android Gradle versionName ve APK CI aapt denetimindeki versionName/versionCode aynı sürümü tanımlamalıdır; sürüm yükseltmesinde bu alanlardan biri geride kalırsa CI başarısız olmalıdır.


102. Android launcher adı, Android string resource, APP_CONFIG.name ve PWA name/short_name aynı BURTEKS-AI kimliğini göstermelidir. APP_CONFIG.locale ile PWA manifest lang eşleşmeli; Android RTL desteği etkin kalmalıdır.


103. Android yedek dışa aktarma dosya seçicisi başlatılamazsa bekleyen yedek içeriği temizlenmeli ve uygulama güvenli sabit hata durumu göstermelidir; başlatma hatası sessiz başarısızlık olarak kalmamalıdır.


104. Android launcher icon kaynağı AndroidManifest.xml içinde tanımlı olmalı ve mevcut vector drawable dosyasına çözülmelidir. PWA manifestindeki her ikon yolu uygulama içindeki geçerli SVG dosyasına çözülmeli ve service worker önbellek listesinde bulunmalıdır.


105. PWA manifest açık bir `scope` tanımlamalı; `start_url` aynı origin ve scope içinde kalmalı, uygulama giriş HTML dosyasına çözülmeli. HTML manifest bağlantısı ve theme-color değeri manifest ile eşleşmelidir.


106. PWA manifesti açık ve kararlı bir `id` tanımlamalıdır; kimlik aynı origin üzerinde kalmalı ve manifest `scope` alanının dışına çıkmamalıdır. `start_url` da aynı uygulama kimliği/scope içinde kalmalıdır.


107. AndroidManifest.xml uygulama yedeklemesini `allowBackup=false` ile kapalı tutmalı, cleartext trafiği reddetmeli, RTL desteğini korumalı ve dışa açık bileşen yüzeyini yalnızca launcher Activity ile sınırlamalıdır. Gereksiz internet izni, service, receiver veya provider eklenmesi sözleşme testini düşürmelidir.


108. Teknik bilgi yedeği içe aktarma alanı yalnızca JSON dosyalarını seçmeye yönlendirmeli; 2.000.000 bayttan büyük dosyalar `file.text()` çağrısından önce reddedilmeli ve input değeri temizlenmelidir. Başarılı veya başarısız deneme sonrasında dosya input'u yeniden kullanılabilir kalmalıdır.


109. Uygulama kabuğunun Content Security Policy tanımı `default-src`, `script-src` ve `connect-src` için yalnızca `'self'` kullanmalı; `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` zorunlu olmalıdır. `unsafe-eval` veya uzak HTTPS kaynak izni eklenmesi CI testini düşürmelidir.


110. Uygulama kabuğunda satır içi stil gereksinimi bulunmadığı sürece `style-src` yalnızca `'self'` olmalıdır. CSP içinde `unsafe-inline` veya `unsafe-eval` bulunmamalı; uygulamanın stilleri yerel CSS dosyasından yüklenmelidir.

# BURTEKS-AI Android kabul ve cihaz testi planı

## CI'da otomatik doğrulananlar

- Java 17 + Android SDK 35 + Gradle 8.9 ile debug APK ve imzasız release APK derlemesi.
- Her iki APK'de paket adı, versionCode ve temel yerel uygulama asset'lerinin doğrulanması.
- CI'daki imzasız release APK dağıtım paketi değildir; nihai imzalama ve cihaz kabul testleri ayrıca tamamlanmalıdır.
- APK paket adı, versionCode ve uygulama dosyalarının APK içine kopyalanması.
- Node tabanlı çekirdek, API, yerel bilgi deposu ve ekran sözleşme testleri.
- Android WebView güvenlik ayarları, appassets origin kısıtı ve Activity yaşam döngüsü sözleşmeleri.

## Gerçek cihazda yapılması gerekenler

Bu maddeler henüz gerçek cihazda çalıştırılmış olarak kabul edilmez. Nihai kararlı sürümden önce fiziksel cihaz veya emülatörde doğrulanmalıdır.

1. Uygulama ilk açılışta ana sayfayı yükler ve sürüm bilgisini gösterir.
2. İnternet bağlantısı kapalıyken uygulama ve Formula Engine ekranı açılır.
3. Beş temel hesaplama ve diğer Formula Engine adayları geçerli girişlerde sonuç üretir.
4. Boş, metin, negatif ve sınır dışı girişlerde kullanıcıya anlaşılır hata gösterilir.
5. Akademi taslak dersi, kısa sınav ve geçici yetkinlik önerisi çalışır.
6. Teknik kaynak ve iddia taslakları eklenir; yeni iddialar UNVERIFIED kalır.
7. Makine referansı taslağı kaydedilir; kontrol/setpoint alanları kabul edilmez.
8. JSON yedeği Android dosya seçicisiyle dışa aktarılır ve içe alınır.
9. İçe alınan kayıtlar UNVERIFIED durumuna düşürülür.
10. Kullanıcı onayıyla tüm yerel taslaklar temizlenir.
11. Android geri tuşu ekran geçmişinde çalışır; uygulamadan çıkış davranışı tutarlıdır.
12. Ekran döndürme ve Activity yeniden oluşturma sonrası gezinme durumu korunur.
13. Durum çubuğu, gezinme çubuğu, ekran kesikleri ve klavye görünümünde içerik örtüşmez.
14. Harici URL gezinmesi engellenir; uygulama yalnızca yerel appassets origin'ini kullanır.
15. Teknik terimler sözlüğünde arama ve kategori filtresi birlikte kullanılır; 26 taslak terim DRAFT gösterilir ve AI öğretmen kanıtı olarak kullanılmaz.
16. Sözlükte Türkçe terim ve İngilizce diğer ad araması yapılır; kategori değiştirildiğinde sonuçlar güncellenir.
17. Textile Academy değer zinciri kursunun dört dersinde ilişkili sözlük terimleri görünür; tüm terimler açıldığında DRAFT uyarısı korunur.
18. Academy dersindeki bir sözlük terimine dokunulduğunda Teknik Bilgi Merkezi açılır ve seçilen terim/kategori araması otomatik doldurulur.
19. Ders tamamlandı işareti cihazda kalıcıdır; uygulama yeniden açıldığında korunur ve kullanıcı tarafından geri alınabilir.
20. Yerel öğrenme ilerlemesi sıfırlanabilir; hiçbir ilerleme sunucuya veya çalışan performans kaydına gönderilmez.
21. Android depolama erişimi kısıtlandığında Akademi ekranı kapanmaz; ilerleme kaydetme/sıfırlama hatası kullanıcıya bildirilir.
22. Academy ilerleme JSON yedeği oluşturulur, kopyalanıp geri yüklenir; bozuk, bilinmeyen veya fazla büyük yedek mevcut ilerlemeyi değiştirmez.
23. Eski uygulama sürümünden kalmış uygulama-alt-dizin service worker kaydı varsa yeni sürüm eski kaydı ve v1 cache'ini temizler; uygulama yeni üst dizin service worker'ıyla çevrimdışı açılır.
24. Geçerli Academy yedeği geri yüklenmeden önce mevcut ilerlemenin değiştirileceği onayı görünür; İptal seçildiğinde ilerleme aynen korunur.
25. Yedek oluşturulduğunda JSON alanı odaklanır ve metin seçilir; Android klavye/bağlam menüsü üzerinden kopyalanıp başka yerde saklanabilir.
26. Ders tamamlama işaretleri uygulama kapatılıp yeniden açıldığında korunur; yeni uygulama oturumu ve yeniden oluşturulan ilerleme deposu aynı sonuçları yükler.
27. Yedek geri yüklendikten sonra ders düğmeleri, ders sayıları ve kurs ilerleme çubukları hemen güncellenir; uygulama yeniden açıldığında da aynı ilerleme korunur.
28. Ana ekrandaki sürüm etiketi 0.3.25-dev gösterir; Android uygulama bilgisi versionCode 20 olarak görünür.
29. WebView yalnızca uygulama ekranı yolunda gezinmeye izin verir; uygulama dışı yerel yollar ve güvenilmeyen sayfalardan dosya seçici çağrısı reddedilir.
30. TalkBack ile ders tamamlama düğmeleri ve kurs ilerleme çubukları anlaşılır adlarla okunur; klavye odak çerçevesi görünür ve azaltılmış hareket tercihi korunur.
29. Uygulama arka plana alınıp tekrar açıldığında WebView duraklatma/devam davranışıyla sorunsuz çalışır; ekran ve yerel ilerleme kaybolmaz.
30. Ekran döndürme ve sistem tarafından Activity yeniden oluşturma sonrasında WebView gezinme durumu geri yüklenir; boş veya çift açılmış ekran oluşmaz.
31. Dosya seçici açıkken kullanıcı işlemi iptal ederse bekleyen seçim çağrısı güvenli biçimde kapatılır; sonraki dosya seçimi çalışmaya devam eder.
32. Uygulama kapatılırken WebView yüklemesi durur, WebView kaynağı serbest bırakılır ve bekleyen dosya/aktarımı callback'leri temizlenir.

33. Uçak modu/çevrimdışı durumda ana sayfa, Akademi dersleri, sözlük ve teknik hesaplama modülleri açılır; gerekli yerel JavaScript ve CSS kaynakları önbellekten yüklenir.
34. Yeni uygulama sürümünde önbelleğe alınması gereken bir kaynak eksikse uygulama eski/yarım bir kabukla sessizce devam etmez; güncelleme ve tekrar açılış davranışı kontrol edilir.
35. Android APK içindeki `assets/www/app`, `assets/www/core` ve üst dizindeki service worker kaynakları güncel web kaynaklarıyla eşleşir.
36. WebView güvenilir uygulama yolunda yalnızca `assets/www/app` altındaki geçerli yol segmentlerini açar; `..` içeren yol segmentleri, farklı portlar ve uygulama dışı yollar engellenir.

37. Yerel teknik taslak kaydı sırasında depolama alanı dolu/erişilemez olduğunda önceki kayıtlar korunur; hata kullanıcıya gösterilir.
38. Bozuk veya şema dışı bir `replace` yedeği içe aktarıldığında mevcut teknik taslaklar silinmez.
39. Yerel taslakları temizleme işlemi depolama hatası nedeniyle başarısız olursa önceki taslaklar korunur ve hata kullanıcıya bildirilir.
40. Yerel taslaklar okunamadığında uygulama boş depo varsaymaz veya mevcut veriyi üzerine yazmaz; okuma hatası kullanıcıya bildirilir.

41. Akademi ilerlemesi depodan okunamadığında ders tamamlama ve temizleme kontrolleri devre dışı kalır; uygulama boş ilerleme varmış gibi davranmaz ve geçerli yedek içe aktarma seçeneği açık kalır.
42. Akademi yedeği geri yüklenirken depolama yazma hatası oluşursa önceki ders ilerlemesi korunur; hata mesajı gösterilir ve uygulama yeniden açıldığında önceki ilerleme okunabilir.
43. Bozuk Akademi ilerleme verisi otomatik olarak boş veriyle üzerine yazılmaz; kullanıcı geçerli yedekle onarım yapabilir.


44. Akademi ilerleme yedeği teknik bilgi taslakları içe aktarma alanına verildiğinde biçim/sürüm kontrolüyle reddedilir; mevcut teknik taslaklar korunur.
45. Teknik bilgi taslak yedeği Akademi ilerleme geri yükleme alanına verildiğinde reddedilir; mevcut ders ilerlemesi korunur.
46. Uygulama güncellemesinden sonra aynı uygulama verisi korunarak teknik taslaklar ve Akademi ilerlemesi ayrı ayrı yeniden açılır; her iki veri kümesinin biçimi ve içerik bütünlüğü doğrulanır. Bu kontrol fiziksel Android cihazda yapılmadan tamamlandı sayılmaz.
47. Uygulama yeniden başlatıldıktan sonra yerel teknik taslaklar kaynak bağlantılarıyla, doğrulanmamış statüsü korunarak yüklenir; Akademi ders ilerlemesi yalnızca bilinen ders kimlikleriyle yüklenir.
48. Eski sürümden alınan schemaVersion alanı bulunmayan teknik taslak JSON yedeği içe aktarılır; ilk kayıt v1 biçimine yükseltilir, kaynak ve iddialar korunur.


48. Önceki uygulama sürümünden kalan `schemaVersion` alanı bulunmayan yerel teknik taslak verisi açılır; kaynak ve iddialar kaybolmadan yüklenir.
49. Eski yerel taslakta `machineReferences` alanı bulunmuyorsa güvenli boş listeye geçirilir; ilk başarılı kayıt sonrasında veri `schemaVersion: 1` ile saklanır.
50. Tanınmayan ileri şema sürümüne sahip yerel taslak verisi açılırken hata bildirilir; uygulama veriyi boş veriyle veya yeni şemayla üzerine yazmaz.
51. Şema geçişi sonrasında teknik iddialar `UNVERIFIED` kalır; geçiş işlemi doğrulama statüsü veya kaynak bağlantılarını yükseltmez/değiştirmez.

## Yayın öncesi kapatma koşulları

- Yukarıdaki gerçek cihaz testlerinin kaydedilmiş sonuçları.
- Kaynak kataloğu ve ders içeriklerinin yetkili teknik incelemesi.
- AI model sağlayıcısı ve sunucu veri deposu bağlanacaksa ayrı güvenlik, gizlilik ve kimlik doğrulama incelemesi.
- Nihai sürüm numarası, versionCode artışı ve imzalama stratejisi.
- Nihai paket dışında ara APK/ZIP teslim edilmemesi.


52. Geçerli teknik taslak yedeği içe aktarılırken yerel depolama yazma hatası oluşturulur; mevcut teknik kaynak ve iddialar değişmeden kalır.
53. Geçerli Akademi yedeği geri yüklenirken yerel depolama yazma hatası oluşturulur; mevcut ders ilerlemesi korunur.
54. Akademi ilerlemesi temizlenirken yerel depolama kaldırma hatası oluşturulur; önceki ders ilerlemesi yeniden açılışta korunur.

55. Eğitim amaçlı teknik taslak yedeği UTF-8 bayt cinsinden 2 MB sınırını aşarsa içe aktarma reddedilir; mevcut kayıtlar korunur. Çok baytlı karakterler sınır hesabında doğru sayılır.

56. Teknik taslak yedeğinde kaynak, iddia veya makine referansı kimliği yineleniyorsa hem merge hem replace içe aktarma reddedilir; yinelenen kayıtlar sessizce birleştirilmez ve mevcut tüm taslaklar korunur.


57. Teknik taslak yedeği içe aktarılırken bir iddianın, makine referansının veya makine bileşeninin kaynak listesinde bulunmayan kaynak kimliği varsa hem merge hem replace reddedilir; mevcut taslakların tamamı değişmeden kalır.

58. Bir makine referansında aynı componentId iki kez kullanılmışsa yedek içe aktarma hem merge hem replace modunda reddedilir; kayıtlar sessizce birleştirilmez ve mevcut taslaklar korunur.


59. Harici teknik taslak yedeği içinde iddia veya makine referansı REVIEWED ve reviewer bilgileriyle işaretlenmiş olsa bile içe aktarma bunları UNVERIFIED durumuna indirir; inceleyen kişi/tarih alanları ve bileşenlere eklenmiş sahte inceleme metadata'sı korunmaz.


60. Yerel teknik taslak depolamasında JSON biçimi geçerli olsa bile kök değer null/dizi/sayı ise veya kaynak, iddia ya da makine referansı listeleri dizi değilse yükleme reddedilir; depodaki ham veri otomatik olarak boş veriyle değiştirilmez.
61. Yerel teknik taslak kayıt listelerinde null kayıt bulunursa yükleme reddedilir; uygulama mevcut ham veriyi üzerine yazmaz ve yedek dışa aktarma hatayı görünür kılar.
62. Harici teknik taslak yedeğinde kaynak, iddia veya makine referansı listeleri bozuksa ya da listelerde null kayıt varsa hem merge hem replace reddedilir; önceki teknik taslak yedeği birebir korunur.


63. Aynı cihaz depolamasında Akademi ilerlemesi ve teknik taslaklar birlikte varken uygulama/store yeniden oluşturulur; iki veri kümesi ayrı anahtarlarından doğru yüklenir. Teknik taslakları temizleme veya teknik taslak yedeğini geri yükleme işlemi Akademi ilerlemesini değiştirmemelidir.

64. Eski sürümden kalan `schemaVersion` alanı olmayan teknik taslak verisi ilk başarılı kayıtta v1 şemasına yükseltilir; kaynaklar, iddialar, makine referansları ve kaynak bağlantıları korunur.
65. Akademi ilerleme verisi bilinmeyen ileri bir şema sürümündeyse yükleme ve yeni tamamlama kaydı reddedilir; orijinal depolama içeriği değiştirilmez ve geçerli yedekle onarım yolu açık kalır.
66. Service worker güncellemesi yalnızca `burteks-ai-shell-` önbellek alanındaki eski uygulama kabuklarını siler; aynı CacheStorage içindeki başka uygulama önbellekleri ve localStorage içindeki Akademi/teknik taslak verileri korunur. Bu davranışın cihaz kabulü fiziksel Android testinde ayrıca doğrulanır.


67. Yeni service worker kurulumu sırasında uygulama kabuğunun tüm zorunlu dosyaları önbelleğe alınmadan yeni worker etkinleşmez; çevrimdışı açılış için ana HTML, Akademi ilerleme modülü ve teknik taslak deposu dosyaları yeni cache içinde bulunur.

68. Yeni service worker etkinleştiğinde yalnızca eski `burteks-ai-shell-` cache sürümleri silinir; geçerli sürüm, başka uygulamaların cache alanları ve cihazdaki localStorage eğitim verileri korunur. Güncelleme sonrası çevrimdışı açılış ve mevcut ders/taslak verileri fiziksel Android cihazda ayrıca doğrulanır.


69. Service worker yeni uygulama sürümünü kurarken zorunlu dosyalardan biri indirilemez/önbelleğe alınamazsa install işlemi başarısız olur; yeni worker `skipWaiting` çağrısıyla etkinleşmez ve önceki çalışan sürüm kullanılabilir kalır. Bu davranış çevrimdışı/hatalı ağ koşulunu taklit eden testle ve fiziksel Android cihazda ayrıca doğrulanır.

70. Uygulama güncellemesi ve yeniden başlatma sonrasında `burteks-ai:academy-progress:v1` ile `burteks-ai.knowledge.drafts.v1` anahtarları ve içerikleri korunur; Akademi tamamlanan ders kimlikleri, teknik taslak kaynak bağlantıları ve UNVERIFIED durumu değişmez. Test aynı uygulama verisi korunarak fiziksel Android cihazda yapılır; uygulama verisini temizleme veya kaldırıp yeniden kurma bu testin parçası değildir.


71. Çevrimdışı uygulama kabuğu dosyası GET isteğiyle istendiğinde service worker önbellekteki yanıtı kullanır; aynı istek için ağ isteği başlatılmaz. Bu davranış çevrimdışı modül yükleme senaryosunda doğrulanır.

72. GET isteği önbellekte bulunmuyorsa service worker ağ yanıtına geri döner; istek URL'si değiştirilmeden iletilir ve uygulamanın önbellek dışı kaynakları normal ağ akışını kullanır.

73. POST ve diğer GET dışı istekler service worker tarafından yakalanıp önbellek yanıtına dönüştürülmez; istek uygulamanın normal ağ davranışına bırakılır. Bu kontrol API/gelecekteki entegrasyon isteklerinin cache-first akışına karışmadığını doğrular.


74. Service worker GET isteğini yalnızca `burteks-ai-shell-v6` uygulama kabuğu cache alanında arar; CacheStorage genelinde arama yapmaz. Aynı URL başka uygulama cache'inde bulunsa bile BURTEKS-AI yanıtı başka uygulamanın içeriğiyle değiştirilmemelidir.

75. BURTEKS-AI cache alanında GET yanıtı yoksa istek aynı URL ile ağa yönlendirilir; başka cache alanlarındaki eşleşmeler kullanılmaz. Fiziksel Android kabulünde başka bir cache alanına aynı URL için farklı içerik koyularak izolasyon ayrıca doğrulanır.


76. Uygulama cache alanı açılamaz veya cache okuma işlemi hata verirse service worker çevrimiçi GET isteğini aynı URL ile ağa yönlendirir; cache altyapısındaki hata uygulamanın çevrimiçi erişimini tek başına kesmemelidir. Ağ bağlantısı yoksa ağ isteğinin başarısız olması normaldir; bu test çevrimiçi hata toleransını doğrular.


77. BURTEKS-AI v6 cache alanı başarıyla açılsa bile ilgili GET isteği için `cache.match()` hata verirse service worker aynı URL ile ağ yedeğine geçer; cache eşleşme hatası çevrimiçi isteği kesmemelidir.


78. Service worker `APP_FILES` listesinde yer alan tüm uygulama kabuğu yolları birbirinden farklı, uygulama köküne göreli ve mevcut dosyalara karşılık gelmelidir; eksik veya yinelenen yol uygulama güncellemesi öncesi testte yakalanmalıdır.


79. Ana uygulama giriş modülünden başlayan yerel JavaScript/ESM import zincirindeki tüm dosyalar service worker `APP_FILES` önbellek listesinde bulunmalıdır; yeni bir yerel modül eklenip precache listesine eklenmezse otomatik test başarısız olmalıdır.


80. Ana uygulama HTML dosyasının yerel `href` ve `src` kaynaklarının tamamı service worker `APP_FILES` listesinde bulunmalıdır; sayfaya eklenen yeni bir stil, betik, ikon veya manifest kaynağı çevrimdışı önbelleğe alınmadan bırakılmamalıdır.


81. Android `syncWebAssets` görevi, service worker `APP_FILES` listesindeki tüm uygulama ve çekirdek dosyalarını doğru `assets/www/app` ve `assets/www/core` konumlarına kopyalamalı; kök service worker da `assets/www/service-worker.js` konumuna aktarılmalıdır. WebViewAssetLoader başlangıç adresi bu paket yapısıyla eşleşmelidir.

82. Android WebView içinde DOM storage açık olmalı; uygulama yeniden oluşturma/normal yaşam döngüsü sırasında WebView durumu kaydedilip geri yüklenmelidir. Uygulama kodu Akademi ilerlemesi ve teknik taslaklar için iki ayrı localStorage anahtarı kullanmalı; normal yaşam döngüsünde WebView depolaması temizlenmemelidir. Bu sözleşme testi fiziksel cihaz testinin yerine geçmez.

83. Android debug/release derleme ve APK içerik denetimi, uygulama kabuğunun paket içindeki dosya yollarını doğrulamalıdır. Fiziksel cihazda yeniden başlatma, güncelleme ve verilerin korunması ayrıca kaydedilmelidir.


84. Android WebView service worker kullanımı destekleniyorsa ServiceWorkerControllerCompat istemcisi herhangi bir WebView oluşturulup sayfa yüklenmeden önce kurulmalıdır; SERVICE_WORKER_BASIC_USAGE ve SERVICE_WORKER_SHOULD_INTERCEPT_REQUEST özellikleri kontrol edilmelidir.

85. Service worker tarafından istenen /assets/www/app/, /assets/www/core/ ve /assets/www/service-worker.js dosyaları yalnızca doğrulanmış appassets.androidplatform.net HTTPS kökünde WebViewAssetLoader üzerinden karşılanmalıdır. Güvenilmeyen URI'ler yerel asset yanıtı almamalıdır. Çevrimdışı ilk kurulum ve güncelleme davranışı fiziksel Android cihazda ayrıca doğrulanmalıdır.


86. Android CI hem debug hem release APK içeriğini service worker APP_FILES manifestindeki her app/core dosyası için doğrulamalıdır; APK'da bulunmayan tek bir dosya derleme kabulünü başarısız kılmalıdır. Kök service-worker.js dosyası da ayrıca pakette bulunmalıdır.


87. Android başlangıç sayfası, göreli service-worker.js kayıt adresi ve varsayılan service worker scope'u aynı appassets.androidplatform.net/assets/www/ kökünde çözülmelidir. APP_FILES içindeki her app/core yolu bu scope altında kalmalı; farklı origin veya scope dışına çıkan bir dosya CI testinde reddedilmelidir.


88. Android WebViewAssetLoader, HTML module betikleri ve service worker JavaScript dosyaları için JavaScript MIME türünü açıkça döndürmelidir; .js ve .mjs dosyaları text/javascript olarak sunulmalıdır.
89. PWA web manifest dosyası application/manifest+json, JSON dosyaları application/json MIME türüyle sunulmalıdır; gerçek WebView üzerinde modül yükleme ve manifest algılama ayrıca fiziksel cihazda doğrulanmalıdır.


90. Android WebViewAssetLoader, JavaScript modülleri (.js/.mjs), PWA web manifest ve JSON metin dosyalarını UTF-8 kodlamasıyla sunmalıdır; Türkçe karakter içeren eğitim kataloğu modül yanıtında bozulma olmamalıdır.


91. Android MIME sözleşme testi, Kotlin when dallarının blok biçiminde yazılmasını kabul etmeli ve her uzantı dalında MIME atamasını ayrı ayrı doğrulamalıdır. Test biçimsel satır düzenine değil, gerçek MIME davranışına bağlanmalıdır.


92. Android WebView yerel asset yükleyicisi HTML/HTM için text/html, CSS için text/css ve SVG için image/svg+xml türlerini de açıkça atamalı; uygulama kabuğu, stil ve ikon yanıtlarının MIME türü cihazın uzantı tahminine bağlı kalmamalıdır.


93. Debug ve release APK'larında her APP_FILES varlığı ve service-worker.js tam bir kez bulunmalıdır; eksik veya yinelenen ZIP girdileri paket kabulünü başarısız kılmalıdır.


94. Android web varlıkları paketlenmeden önce Gradle Sync göreviyle kaynak klasörlerden hedef assets/www ağacına kopyalanmalıdır; Sync görevi eski kaynakta artık bulunmayan varlıkları hedefte bırakmamalı ve preBuild öncesinde çalışmalıdır.


95. Android teknik taslak yedeği dışa aktarma köprüsü 2 MB içerik sınırı, güvenilir uygulama origin kontrolü, güvenli dosya adı, kullanıcı tarafından seçilen ACTION_CREATE_DOCUMENT hedefi ve UTF-8 yazımıyla sınırlandırılmalıdır. Dosya seçici yalnızca güvenilir uygulama sayfasından açılmalı; içe aktarma tarafında da 2 MB sınırı ve mevcut şema doğrulaması korunmalıdır.


96. Teknik bilgi yedeği içe aktarma alanı yalnızca application/json ve .json dosyalarını seçime sunmalı; Android dosya seçicisi güvenilir uygulama origin'inden açılmalı, 2 MB sınırı dosya okunmadan önce uygulanmalı ve gereksiz geniş depolama/medya izinleri istenmemelidir.


97. Android yedek dışa aktarma sınırı karakter sayısıyla değil UTF-8 bayt sayısıyla uygulanmalıdır; dışa aktarma ve uygulama içe aktarma dosya sınırı aynı 2.000.000 bayt olmalı ve boyut kontrolünden geçen UTF-8 bayt dizisi dosyaya aynen yazılmalıdır.


98. Android yedek dışa aktarma dosya seçicisi için aynı anda yalnızca bir bekleyen istek bulunmalıdır; önceki kullanıcı seçimi/iptali veya başlatma hatası bekleyen durumu temizlemeden ikinci dışa aktarma başlatılmamalıdır. Activity kapanırken bekleyen yedek içeriği temizlenmelidir.


99. Android yedek dışa aktarma tamamlandığında uygulama başarı, kullanıcı iptali ve dosyaya yazma hatasını birbirinden ayırarak göstermelidir. Yerel JavaScript olayı yalnızca sabit durum kodları taşımalı; dinamik içerik script içine eklenmemeli ve sonuç yalnızca güvenilir uygulama origin'inde yayınlanmalıdır.


100. UTF-8 yedek verisi 2.000.000 bayt sınırını aşarsa Android köprüsü dosya seçiciyi açmamalı; güvenilir uygulama origin'inde kullanıcıya sabit hata durumu bildirmelidir.


101. Uygulama kabuğundaki APP_CONFIG.version, Android Gradle versionName ve APK CI aapt denetimindeki versionName/versionCode aynı sürümü tanımlamalıdır; sürüm yükseltmesinde bu alanlardan biri geride kalırsa CI başarısız olmalıdır.


102. Android launcher adı, Android string resource, APP_CONFIG.name ve PWA name/short_name aynı BURTEKS-AI kimliğini göstermelidir. APP_CONFIG.locale ile PWA manifest lang eşleşmeli; Android RTL desteği etkin kalmalıdır.


103. Android yedek dışa aktarma dosya seçicisi başlatılamazsa bekleyen yedek içeriği temizlenmeli ve uygulama güvenli sabit hata durumu göstermelidir; başlatma hatası sessiz başarısızlık olarak kalmamalıdır.


104. Android launcher icon kaynağı AndroidManifest.xml içinde tanımlı olmalı ve mevcut vector drawable dosyasına çözülmelidir. PWA manifestindeki her ikon yolu uygulama içindeki geçerli SVG dosyasına çözülmeli ve service worker önbellek listesinde bulunmalıdır.


105. PWA manifest açık bir `scope` tanımlamalı; `start_url` aynı origin ve scope içinde kalmalı, uygulama giriş HTML dosyasına çözülmeli. HTML manifest bağlantısı ve theme-color değeri manifest ile eşleşmelidir.


106. PWA manifesti açık ve kararlı bir `id` tanımlamalıdır; kimlik aynı origin üzerinde kalmalı ve manifest `scope` alanının dışına çıkmamalıdır. `start_url` da aynı uygulama kimliği/scope içinde kalmalıdır.


107. AndroidManifest.xml uygulama yedeklemesini `allowBackup=false` ile kapalı tutmalı, cleartext trafiği reddetmeli, RTL desteğini korumalı ve dışa açık bileşen yüzeyini yalnızca launcher Activity ile sınırlamalıdır. Gereksiz internet izni, service, receiver veya provider eklenmesi sözleşme testini düşürmelidir.


108. Teknik bilgi yedeği içe aktarma alanı yalnızca JSON dosyalarını seçmeye yönlendirmeli; 2.000.000 bayttan büyük dosyalar `file.text()` çağrısından önce reddedilmeli ve input değeri temizlenmelidir. Başarılı veya başarısız deneme sonrasında dosya input'u yeniden kullanılabilir kalmalıdır.


109. Uygulama kabuğunun Content Security Policy tanımı `default-src`, `script-src` ve `connect-src` için yalnızca `'self'` kullanmalı; `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` zorunlu olmalıdır. `unsafe-eval` veya uzak HTTPS kaynak izni eklenmesi CI testini düşürmelidir.


110. Uygulama kabuğunda satır içi stil gereksinimi bulunmadığı sürece `style-src` yalnızca `'self'` olmalıdır. CSP içinde `unsafe-inline` veya `unsafe-eval` bulunmamalı; uygulamanın stilleri yerel CSS dosyasından yüklenmelidir.


111. App giriş HTML dosyası yalnızca yerel `main.js` modül betiğini kullanmalı; satır içi script içeriği, satır içi olay işleyicileri veya uzak script/link kaynakları bulunmamalıdır. Bu koşul sıkı `script-src 'self'` CSP ile uyumu korur.


112. Uygulama kabuğunun önbelleğe alınan HTML/CSS/JS kaynakları değiştiğinde service worker cache sürümü artırılmalı; yeni worker v7 önbelleğini kurduktan sonra yalnızca eski `burteks-ai-shell-*` sürümleri silmeli, yeni v7 ve diğer uygulamaların cache alanlarını korumalıdır.

# BURTEKS-AI Android kabul ve cihaz testi planı

## CI'da otomatik doğrulananlar

- Java 17 + Android SDK 35 + Gradle 8.9 ile debug APK ve imzasız release APK derlemesi.
- Her iki APK'de paket adı, versionCode ve temel yerel uygulama asset'lerinin doğrulanması.
- CI'daki imzasız release APK dağıtım paketi değildir; nihai imzalama ve cihaz kabul testleri ayrıca tamamlanmalıdır.
- APK paket adı, versionCode ve uygulama dosyalarının APK içine kopyalanması.
- Node tabanlı çekirdek, API, yerel bilgi deposu ve ekran sözleşme testleri.
- Android WebView güvenlik ayarları, appassets origin kısıtı ve Activity yaşam döngüsü sözleşmeleri.

## Gerçek cihazda yapılması gerekenler

Bu maddeler henüz gerçek cihazda çalıştırılmış olarak kabul edilmez. Nihai kararlı sürümden önce fiziksel cihaz veya emülatörde doğrulanmalıdır.

1. Uygulama ilk açılışta ana sayfayı yükler ve sürüm bilgisini gösterir.
2. İnternet bağlantısı kapalıyken uygulama ve Formula Engine ekranı açılır.
3. Beş temel hesaplama ve diğer Formula Engine adayları geçerli girişlerde sonuç üretir.
4. Boş, metin, negatif ve sınır dışı girişlerde kullanıcıya anlaşılır hata gösterilir.
5. Akademi taslak dersi, kısa sınav ve geçici yetkinlik önerisi çalışır.
6. Teknik kaynak ve iddia taslakları eklenir; yeni iddialar UNVERIFIED kalır.
7. Makine referansı taslağı kaydedilir; kontrol/setpoint alanları kabul edilmez.
8. JSON yedeği Android dosya seçicisiyle dışa aktarılır ve içe alınır.
9. İçe alınan kayıtlar UNVERIFIED durumuna düşürülür.
10. Kullanıcı onayıyla tüm yerel taslaklar temizlenir.
11. Android geri tuşu ekran geçmişinde çalışır; uygulamadan çıkış davranışı tutarlıdır.
12. Ekran döndürme ve Activity yeniden oluşturma sonrası gezinme durumu korunur.
13. Durum çubuğu, gezinme çubuğu, ekran kesikleri ve klavye görünümünde içerik örtüşmez.
14. Harici URL gezinmesi engellenir; uygulama yalnızca yerel appassets origin'ini kullanır.
15. Teknik terimler sözlüğünde arama ve kategori filtresi birlikte kullanılır; 26 taslak terim DRAFT gösterilir ve AI öğretmen kanıtı olarak kullanılmaz.
16. Sözlükte Türkçe terim ve İngilizce diğer ad araması yapılır; kategori değiştirildiğinde sonuçlar güncellenir.
17. Textile Academy değer zinciri kursunun dört dersinde ilişkili sözlük terimleri görünür; tüm terimler açıldığında DRAFT uyarısı korunur.
18. Academy dersindeki bir sözlük terimine dokunulduğunda Teknik Bilgi Merkezi açılır ve seçilen terim/kategori araması otomatik doldurulur.
19. Ders tamamlandı işareti cihazda kalıcıdır; uygulama yeniden açıldığında korunur ve kullanıcı tarafından geri alınabilir.
20. Yerel öğrenme ilerlemesi sıfırlanabilir; hiçbir ilerleme sunucuya veya çalışan performans kaydına gönderilmez.
21. Android depolama erişimi kısıtlandığında Akademi ekranı kapanmaz; ilerleme kaydetme/sıfırlama hatası kullanıcıya bildirilir.
22. Academy ilerleme JSON yedeği oluşturulur, kopyalanıp geri yüklenir; bozuk, bilinmeyen veya fazla büyük yedek mevcut ilerlemeyi değiştirmez.
23. Eski uygulama sürümünden kalmış uygulama-alt-dizin service worker kaydı varsa yeni sürüm eski kaydı ve v1 cache'ini temizler; uygulama yeni üst dizin service worker'ıyla çevrimdışı açılır.
24. Geçerli Academy yedeği geri yüklenmeden önce mevcut ilerlemenin değiştirileceği onayı görünür; İptal seçildiğinde ilerleme aynen korunur.
25. Yedek oluşturulduğunda JSON alanı odaklanır ve metin seçilir; Android klavye/bağlam menüsü üzerinden kopyalanıp başka yerde saklanabilir.
26. Ders tamamlama işaretleri uygulama kapatılıp yeniden açıldığında korunur; yeni uygulama oturumu ve yeniden oluşturulan ilerleme deposu aynı sonuçları yükler.
27. Yedek geri yüklendikten sonra ders düğmeleri, ders sayıları ve kurs ilerleme çubukları hemen güncellenir; uygulama yeniden açıldığında da aynı ilerleme korunur.
28. Ana ekrandaki sürüm etiketi 0.3.25-dev gösterir; Android uygulama bilgisi versionCode 20 olarak görünür.
29. WebView yalnızca uygulama ekranı yolunda gezinmeye izin verir; uygulama dışı yerel yollar ve güvenilmeyen sayfalardan dosya seçici çağrısı reddedilir.
30. TalkBack ile ders tamamlama düğmeleri ve kurs ilerleme çubukları anlaşılır adlarla okunur; klavye odak çerçevesi görünür ve azaltılmış hareket tercihi korunur.
29. Uygulama arka plana alınıp tekrar açıldığında WebView duraklatma/devam davranışıyla sorunsuz çalışır; ekran ve yerel ilerleme kaybolmaz.
30. Ekran döndürme ve sistem tarafından Activity yeniden oluşturma sonrasında WebView gezinme durumu geri yüklenir; boş veya çift açılmış ekran oluşmaz.
31. Dosya seçici açıkken kullanıcı işlemi iptal ederse bekleyen seçim çağrısı güvenli biçimde kapatılır; sonraki dosya seçimi çalışmaya devam eder.
32. Uygulama kapatılırken WebView yüklemesi durur, WebView kaynağı serbest bırakılır ve bekleyen dosya/aktarımı callback'leri temizlenir.

33. Uçak modu/çevrimdışı durumda ana sayfa, Akademi dersleri, sözlük ve teknik hesaplama modülleri açılır; gerekli yerel JavaScript ve CSS kaynakları önbellekten yüklenir.
34. Yeni uygulama sürümünde önbelleğe alınması gereken bir kaynak eksikse uygulama eski/yarım bir kabukla sessizce devam etmez; güncelleme ve tekrar açılış davranışı kontrol edilir.
35. Android APK içindeki `assets/www/app`, `assets/www/core` ve üst dizindeki service worker kaynakları güncel web kaynaklarıyla eşleşir.
36. WebView güvenilir uygulama yolunda yalnızca `assets/www/app` altındaki geçerli yol segmentlerini açar; `..` içeren yol segmentleri, farklı portlar ve uygulama dışı yollar engellenir.

37. Yerel teknik taslak kaydı sırasında depolama alanı dolu/erişilemez olduğunda önceki kayıtlar korunur; hata kullanıcıya gösterilir.
38. Bozuk veya şema dışı bir `replace` yedeği içe aktarıldığında mevcut teknik taslaklar silinmez.
39. Yerel taslakları temizleme işlemi depolama hatası nedeniyle başarısız olursa önceki taslaklar korunur ve hata kullanıcıya bildirilir.
40. Yerel taslaklar okunamadığında uygulama boş depo varsaymaz veya mevcut veriyi üzerine yazmaz; okuma hatası kullanıcıya bildirilir.

41. Akademi ilerlemesi depodan okunamadığında ders tamamlama ve temizleme kontrolleri devre dışı kalır; uygulama boş ilerleme varmış gibi davranmaz ve geçerli yedek içe aktarma seçeneği açık kalır.
42. Akademi yedeği geri yüklenirken depolama yazma hatası oluşursa önceki ders ilerlemesi korunur; hata mesajı gösterilir ve uygulama yeniden açıldığında önceki ilerleme okunabilir.
43. Bozuk Akademi ilerleme verisi otomatik olarak boş veriyle üzerine yazılmaz; kullanıcı geçerli yedekle onarım yapabilir.


44. Akademi ilerleme yedeği teknik bilgi taslakları içe aktarma alanına verildiğinde biçim/sürüm kontrolüyle reddedilir; mevcut teknik taslaklar korunur.
45. Teknik bilgi taslak yedeği Akademi ilerleme geri yükleme alanına verildiğinde reddedilir; mevcut ders ilerlemesi korunur.
46. Uygulama güncellemesinden sonra aynı uygulama verisi korunarak teknik taslaklar ve Akademi ilerlemesi ayrı ayrı yeniden açılır; her iki veri kümesinin biçimi ve içerik bütünlüğü doğrulanır. Bu kontrol fiziksel Android cihazda yapılmadan tamamlandı sayılmaz.
47. Uygulama yeniden başlatıldıktan sonra yerel teknik taslaklar kaynak bağlantılarıyla, doğrulanmamış statüsü korunarak yüklenir; Akademi ders ilerlemesi yalnızca bilinen ders kimlikleriyle yüklenir.
48. Eski sürümden alınan schemaVersion alanı bulunmayan teknik taslak JSON yedeği içe aktarılır; ilk kayıt v1 biçimine yükseltilir, kaynak ve iddialar korunur.


48. Önceki uygulama sürümünden kalan `schemaVersion` alanı bulunmayan yerel teknik taslak verisi açılır; kaynak ve iddialar kaybolmadan yüklenir.
49. Eski yerel taslakta `machineReferences` alanı bulunmuyorsa güvenli boş listeye geçirilir; ilk başarılı kayıt sonrasında veri `schemaVersion: 1` ile saklanır.
50. Tanınmayan ileri şema sürümüne sahip yerel taslak verisi açılırken hata bildirilir; uygulama veriyi boş veriyle veya yeni şemayla üzerine yazmaz.
51. Şema geçişi sonrasında teknik iddialar `UNVERIFIED` kalır; geçiş işlemi doğrulama statüsü veya kaynak bağlantılarını yükseltmez/değiştirmez.

## Yayın öncesi kapatma koşulları

- Yukarıdaki gerçek cihaz testlerinin kaydedilmiş sonuçları.
- Kaynak kataloğu ve ders içeriklerinin yetkili teknik incelemesi.
- AI model sağlayıcısı ve sunucu veri deposu bağlanacaksa ayrı güvenlik, gizlilik ve kimlik doğrulama incelemesi.
- Nihai sürüm numarası, versionCode artışı ve imzalama stratejisi.
- Nihai paket dışında ara APK/ZIP teslim edilmemesi.


52. Geçerli teknik taslak yedeği içe aktarılırken yerel depolama yazma hatası oluşturulur; mevcut teknik kaynak ve iddialar değişmeden kalır.
53. Geçerli Akademi yedeği geri yüklenirken yerel depolama yazma hatası oluşturulur; mevcut ders ilerlemesi korunur.
54. Akademi ilerlemesi temizlenirken yerel depolama kaldırma hatası oluşturulur; önceki ders ilerlemesi yeniden açılışta korunur.

55. Eğitim amaçlı teknik taslak yedeği UTF-8 bayt cinsinden 2 MB sınırını aşarsa içe aktarma reddedilir; mevcut kayıtlar korunur. Çok baytlı karakterler sınır hesabında doğru sayılır.

56. Teknik taslak yedeğinde kaynak, iddia veya makine referansı kimliği yineleniyorsa hem merge hem replace içe aktarma reddedilir; yinelenen kayıtlar sessizce birleştirilmez ve mevcut tüm taslaklar korunur.


57. Teknik taslak yedeği içe aktarılırken bir iddianın, makine referansının veya makine bileşeninin kaynak listesinde bulunmayan kaynak kimliği varsa hem merge hem replace reddedilir; mevcut taslakların tamamı değişmeden kalır.

58. Bir makine referansında aynı componentId iki kez kullanılmışsa yedek içe aktarma hem merge hem replace modunda reddedilir; kayıtlar sessizce birleştirilmez ve mevcut taslaklar korunur.


59. Harici teknik taslak yedeği içinde iddia veya makine referansı REVIEWED ve reviewer bilgileriyle işaretlenmiş olsa bile içe aktarma bunları UNVERIFIED durumuna indirir; inceleyen kişi/tarih alanları ve bileşenlere eklenmiş sahte inceleme metadata'sı korunmaz.


60. Yerel teknik taslak depolamasında JSON biçimi geçerli olsa bile kök değer null/dizi/sayı ise veya kaynak, iddia ya da makine referansı listeleri dizi değilse yükleme reddedilir; depodaki ham veri otomatik olarak boş veriyle değiştirilmez.
61. Yerel teknik taslak kayıt listelerinde null kayıt bulunursa yükleme reddedilir; uygulama mevcut ham veriyi üzerine yazmaz ve yedek dışa aktarma hatayı görünür kılar.
62. Harici teknik taslak yedeğinde kaynak, iddia veya makine referansı listeleri bozuksa ya da listelerde null kayıt varsa hem merge hem replace reddedilir; önceki teknik taslak yedeği birebir korunur.


63. Aynı cihaz depolamasında Akademi ilerlemesi ve teknik taslaklar birlikte varken uygulama/store yeniden oluşturulur; iki veri kümesi ayrı anahtarlarından doğru yüklenir. Teknik taslakları temizleme veya teknik taslak yedeğini geri yükleme işlemi Akademi ilerlemesini değiştirmemelidir.

64. Eski sürümden kalan `schemaVersion` alanı olmayan teknik taslak verisi ilk başarılı kayıtta v1 şemasına yükseltilir; kaynaklar, iddialar, makine referansları ve kaynak bağlantıları korunur.
65. Akademi ilerleme verisi bilinmeyen ileri bir şema sürümündeyse yükleme ve yeni tamamlama kaydı reddedilir; orijinal depolama içeriği değiştirilmez ve geçerli yedekle onarım yolu açık kalır.
66. Service worker güncellemesi yalnızca `burteks-ai-shell-` önbellek alanındaki eski uygulama kabuklarını siler; aynı CacheStorage içindeki başka uygulama önbellekleri ve localStorage içindeki Akademi/teknik taslak verileri korunur. Bu davranışın cihaz kabulü fiziksel Android testinde ayrıca doğrulanır.


67. Yeni service worker kurulumu sırasında uygulama kabuğunun tüm zorunlu dosyaları önbelleğe alınmadan yeni worker etkinleşmez; çevrimdışı açılış için ana HTML, Akademi ilerleme modülü ve teknik taslak deposu dosyaları yeni cache içinde bulunur.

68. Yeni service worker etkinleştiğinde yalnızca eski `burteks-ai-shell-` cache sürümleri silinir; geçerli sürüm, başka uygulamaların cache alanları ve cihazdaki localStorage eğitim verileri korunur. Güncelleme sonrası çevrimdışı açılış ve mevcut ders/taslak verileri fiziksel Android cihazda ayrıca doğrulanır.


69. Service worker yeni uygulama sürümünü kurarken zorunlu dosyalardan biri indirilemez/önbelleğe alınamazsa install işlemi başarısız olur; yeni worker `skipWaiting` çağrısıyla etkinleşmez ve önceki çalışan sürüm kullanılabilir kalır. Bu davranış çevrimdışı/hatalı ağ koşulunu taklit eden testle ve fiziksel Android cihazda ayrıca doğrulanır.

70. Uygulama güncellemesi ve yeniden başlatma sonrasında `burteks-ai:academy-progress:v1` ile `burteks-ai.knowledge.drafts.v1` anahtarları ve içerikleri korunur; Akademi tamamlanan ders kimlikleri, teknik taslak kaynak bağlantıları ve UNVERIFIED durumu değişmez. Test aynı uygulama verisi korunarak fiziksel Android cihazda yapılır; uygulama verisini temizleme veya kaldırıp yeniden kurma bu testin parçası değildir.


71. Çevrimdışı uygulama kabuğu dosyası GET isteğiyle istendiğinde service worker önbellekteki yanıtı kullanır; aynı istek için ağ isteği başlatılmaz. Bu davranış çevrimdışı modül yükleme senaryosunda doğrulanır.

72. GET isteği önbellekte bulunmuyorsa service worker ağ yanıtına geri döner; istek URL'si değiştirilmeden iletilir ve uygulamanın önbellek dışı kaynakları normal ağ akışını kullanır.

73. POST ve diğer GET dışı istekler service worker tarafından yakalanıp önbellek yanıtına dönüştürülmez; istek uygulamanın normal ağ davranışına bırakılır. Bu kontrol API/gelecekteki entegrasyon isteklerinin cache-first akışına karışmadığını doğrular.


74. Service worker GET isteğini yalnızca `burteks-ai-shell-v6` uygulama kabuğu cache alanında arar; CacheStorage genelinde arama yapmaz. Aynı URL başka uygulama cache'inde bulunsa bile BURTEKS-AI yanıtı başka uygulamanın içeriğiyle değiştirilmemelidir.

75. BURTEKS-AI cache alanında GET yanıtı yoksa istek aynı URL ile ağa yönlendirilir; başka cache alanlarındaki eşleşmeler kullanılmaz. Fiziksel Android kabulünde başka bir cache alanına aynı URL için farklı içerik koyularak izolasyon ayrıca doğrulanır.


76. Uygulama cache alanı açılamaz veya cache okuma işlemi hata verirse service worker çevrimiçi GET isteğini aynı URL ile ağa yönlendirir; cache altyapısındaki hata uygulamanın çevrimiçi erişimini tek başına kesmemelidir. Ağ bağlantısı yoksa ağ isteğinin başarısız olması normaldir; bu test çevrimiçi hata toleransını doğrular.


77. BURTEKS-AI v6 cache alanı başarıyla açılsa bile ilgili GET isteği için `cache.match()` hata verirse service worker aynı URL ile ağ yedeğine geçer; cache eşleşme hatası çevrimiçi isteği kesmemelidir.


78. Service worker `APP_FILES` listesinde yer alan tüm uygulama kabuğu yolları birbirinden farklı, uygulama köküne göreli ve mevcut dosyalara karşılık gelmelidir; eksik veya yinelenen yol uygulama güncellemesi öncesi testte yakalanmalıdır.


79. Ana uygulama giriş modülünden başlayan yerel JavaScript/ESM import zincirindeki tüm dosyalar service worker `APP_FILES` önbellek listesinde bulunmalıdır; yeni bir yerel modül eklenip precache listesine eklenmezse otomatik test başarısız olmalıdır.


80. Ana uygulama HTML dosyasının yerel `href` ve `src` kaynaklarının tamamı service worker `APP_FILES` listesinde bulunmalıdır; sayfaya eklenen yeni bir stil, betik, ikon veya manifest kaynağı çevrimdışı önbelleğe alınmadan bırakılmamalıdır.


81. Android `syncWebAssets` görevi, service worker `APP_FILES` listesindeki tüm uygulama ve çekirdek dosyalarını doğru `assets/www/app` ve `assets/www/core` konumlarına kopyalamalı; kök service worker da `assets/www/service-worker.js` konumuna aktarılmalıdır. WebViewAssetLoader başlangıç adresi bu paket yapısıyla eşleşmelidir.

82. Android WebView içinde DOM storage açık olmalı; uygulama yeniden oluşturma/normal yaşam döngüsü sırasında WebView durumu kaydedilip geri yüklenmelidir. Uygulama kodu Akademi ilerlemesi ve teknik taslaklar için iki ayrı localStorage anahtarı kullanmalı; normal yaşam döngüsünde WebView depolaması temizlenmemelidir. Bu sözleşme testi fiziksel cihaz testinin yerine geçmez.

83. Android debug/release derleme ve APK içerik denetimi, uygulama kabuğunun paket içindeki dosya yollarını doğrulamalıdır. Fiziksel cihazda yeniden başlatma, güncelleme ve verilerin korunması ayrıca kaydedilmelidir.


84. Android WebView service worker kullanımı destekleniyorsa ServiceWorkerControllerCompat istemcisi herhangi bir WebView oluşturulup sayfa yüklenmeden önce kurulmalıdır; SERVICE_WORKER_BASIC_USAGE ve SERVICE_WORKER_SHOULD_INTERCEPT_REQUEST özellikleri kontrol edilmelidir.

85. Service worker tarafından istenen /assets/www/app/, /assets/www/core/ ve /assets/www/service-worker.js dosyaları yalnızca doğrulanmış appassets.androidplatform.net HTTPS kökünde WebViewAssetLoader üzerinden karşılanmalıdır. Güvenilmeyen URI'ler yerel asset yanıtı almamalıdır. Çevrimdışı ilk kurulum ve güncelleme davranışı fiziksel Android cihazda ayrıca doğrulanmalıdır.


86. Android CI hem debug hem release APK içeriğini service worker APP_FILES manifestindeki her app/core dosyası için doğrulamalıdır; APK'da bulunmayan tek bir dosya derleme kabulünü başarısız kılmalıdır. Kök service-worker.js dosyası da ayrıca pakette bulunmalıdır.


87. Android başlangıç sayfası, göreli service-worker.js kayıt adresi ve varsayılan service worker scope'u aynı appassets.androidplatform.net/assets/www/ kökünde çözülmelidir. APP_FILES içindeki her app/core yolu bu scope altında kalmalı; farklı origin veya scope dışına çıkan bir dosya CI testinde reddedilmelidir.


88. Android WebViewAssetLoader, HTML module betikleri ve service worker JavaScript dosyaları için JavaScript MIME türünü açıkça döndürmelidir; .js ve .mjs dosyaları text/javascript olarak sunulmalıdır.
89. PWA web manifest dosyası application/manifest+json, JSON dosyaları application/json MIME türüyle sunulmalıdır; gerçek WebView üzerinde modül yükleme ve manifest algılama ayrıca fiziksel cihazda doğrulanmalıdır.


90. Android WebViewAssetLoader, JavaScript modülleri (.js/.mjs), PWA web manifest ve JSON metin dosyalarını UTF-8 kodlamasıyla sunmalıdır; Türkçe karakter içeren eğitim kataloğu modül yanıtında bozulma olmamalıdır.


91. Android MIME sözleşme testi, Kotlin when dallarının blok biçiminde yazılmasını kabul etmeli ve her uzantı dalında MIME atamasını ayrı ayrı doğrulamalıdır. Test biçimsel satır düzenine değil, gerçek MIME davranışına bağlanmalıdır.


92. Android WebView yerel asset yükleyicisi HTML/HTM için text/html, CSS için text/css ve SVG için image/svg+xml türlerini de açıkça atamalı; uygulama kabuğu, stil ve ikon yanıtlarının MIME türü cihazın uzantı tahminine bağlı kalmamalıdır.


93. Debug ve release APK'larında her APP_FILES varlığı ve service-worker.js tam bir kez bulunmalıdır; eksik veya yinelenen ZIP girdileri paket kabulünü başarısız kılmalıdır.


94. Android web varlıkları paketlenmeden önce Gradle Sync göreviyle kaynak klasörlerden hedef assets/www ağacına kopyalanmalıdır; Sync görevi eski kaynakta artık bulunmayan varlıkları hedefte bırakmamalı ve preBuild öncesinde çalışmalıdır.


95. Android teknik taslak yedeği dışa aktarma köprüsü 2 MB içerik sınırı, güvenilir uygulama origin kontrolü, güvenli dosya adı, kullanıcı tarafından seçilen ACTION_CREATE_DOCUMENT hedefi ve UTF-8 yazımıyla sınırlandırılmalıdır. Dosya seçici yalnızca güvenilir uygulama sayfasından açılmalı; içe aktarma tarafında da 2 MB sınırı ve mevcut şema doğrulaması korunmalıdır.


96. Teknik bilgi yedeği içe aktarma alanı yalnızca application/json ve .json dosyalarını seçime sunmalı; Android dosya seçicisi güvenilir uygulama origin'inden açılmalı, 2 MB sınırı dosya okunmadan önce uygulanmalı ve gereksiz geniş depolama/medya izinleri istenmemelidir.


97. Android yedek dışa aktarma sınırı karakter sayısıyla değil UTF-8 bayt sayısıyla uygulanmalıdır; dışa aktarma ve uygulama içe aktarma dosya sınırı aynı 2.000.000 bayt olmalı ve boyut kontrolünden geçen UTF-8 bayt dizisi dosyaya aynen yazılmalıdır.


98. Android yedek dışa aktarma dosya seçicisi için aynı anda yalnızca bir bekleyen istek bulunmalıdır; önceki kullanıcı seçimi/iptali veya başlatma hatası bekleyen durumu temizlemeden ikinci dışa aktarma başlatılmamalıdır. Activity kapanırken bekleyen yedek içeriği temizlenmelidir.


99. Android yedek dışa aktarma tamamlandığında uygulama başarı, kullanıcı iptali ve dosyaya yazma hatasını birbirinden ayırarak göstermelidir. Yerel JavaScript olayı yalnızca sabit durum kodları taşımalı; dinamik içerik script içine eklenmemeli ve sonuç yalnızca güvenilir uygulama origin'inde yayınlanmalıdır.


100. UTF-8 yedek verisi 2.000.000 bayt sınırını aşarsa Android köprüsü dosya seçiciyi açmamalı; güvenilir uygulama origin'inde kullanıcıya sabit hata durumu bildirmelidir.


101. Uygulama kabuğundaki APP_CONFIG.version, Android Gradle versionName ve APK CI aapt denetimindeki versionName/versionCode aynı sürümü tanımlamalıdır; sürüm yükseltmesinde bu alanlardan biri geride kalırsa CI başarısız olmalıdır.


102. Android launcher adı, Android string resource, APP_CONFIG.name ve PWA name/short_name aynı BURTEKS-AI kimliğini göstermelidir. APP_CONFIG.locale ile PWA manifest lang eşleşmeli; Android RTL desteği etkin kalmalıdır.


103. Android yedek dışa aktarma dosya seçicisi başlatılamazsa bekleyen yedek içeriği temizlenmeli ve uygulama güvenli sabit hata durumu göstermelidir; başlatma hatası sessiz başarısızlık olarak kalmamalıdır.


104. Android launcher icon kaynağı AndroidManifest.xml içinde tanımlı olmalı ve mevcut vector drawable dosyasına çözülmelidir. PWA manifestindeki her ikon yolu uygulama içindeki geçerli SVG dosyasına çözülmeli ve service worker önbellek listesinde bulunmalıdır.


105. PWA manifest açık bir `scope` tanımlamalı; `start_url` aynı origin ve scope içinde kalmalı, uygulama giriş HTML dosyasına çözülmeli. HTML manifest bağlantısı ve theme-color değeri manifest ile eşleşmelidir.


106. PWA manifesti açık ve kararlı bir `id` tanımlamalıdır; kimlik aynı origin üzerinde kalmalı ve manifest `scope` alanının dışına çıkmamalıdır. `start_url` da aynı uygulama kimliği/scope içinde kalmalıdır.


107. AndroidManifest.xml uygulama yedeklemesini `allowBackup=false` ile kapalı tutmalı, cleartext trafiği reddetmeli, RTL desteğini korumalı ve dışa açık bileşen yüzeyini yalnızca launcher Activity ile sınırlamalıdır. Gereksiz internet izni, service, receiver veya provider eklenmesi sözleşme testini düşürmelidir.


108. Teknik bilgi yedeği içe aktarma alanı yalnızca JSON dosyalarını seçmeye yönlendirmeli; 2.000.000 bayttan büyük dosyalar `file.text()` çağrısından önce reddedilmeli ve input değeri temizlenmelidir. Başarılı veya başarısız deneme sonrasında dosya input'u yeniden kullanılabilir kalmalıdır.


109. Uygulama kabuğunun Content Security Policy tanımı `default-src`, `script-src` ve `connect-src` için yalnızca `'self'` kullanmalı; `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` zorunlu olmalıdır. `unsafe-eval` veya uzak HTTPS kaynak izni eklenmesi CI testini düşürmelidir.


110. Uygulama kabuğunda satır içi stil gereksinimi bulunmadığı sürece `style-src` yalnızca `'self'` olmalıdır. CSP içinde `unsafe-inline` veya `unsafe-eval` bulunmamalı; uygulamanın stilleri yerel CSS dosyasından yüklenmelidir.

# BURTEKS-AI Android kabul ve cihaz testi planı

## CI'da otomatik doğrulananlar

- Java 17 + Android SDK 35 + Gradle 8.9 ile debug APK ve imzasız release APK derlemesi.
- Her iki APK'de paket adı, versionCode ve temel yerel uygulama asset'lerinin doğrulanması.
- CI'daki imzasız release APK dağıtım paketi değildir; nihai imzalama ve cihaz kabul testleri ayrıca tamamlanmalıdır.
- APK paket adı, versionCode ve uygulama dosyalarının APK içine kopyalanması.
- Node tabanlı çekirdek, API, yerel bilgi deposu ve ekran sözleşme testleri.
- Android WebView güvenlik ayarları, appassets origin kısıtı ve Activity yaşam döngüsü sözleşmeleri.

## Gerçek cihazda yapılması gerekenler

Bu maddeler henüz gerçek cihazda çalıştırılmış olarak kabul edilmez. Nihai kararlı sürümden önce fiziksel cihaz veya emülatörde doğrulanmalıdır.

1. Uygulama ilk açılışta ana sayfayı yükler ve sürüm bilgisini gösterir.
2. İnternet bağlantısı kapalıyken uygulama ve Formula Engine ekranı açılır.
3. Beş temel hesaplama ve diğer Formula Engine adayları geçerli girişlerde sonuç üretir.
4. Boş, metin, negatif ve sınır dışı girişlerde kullanıcıya anlaşılır hata gösterilir.
5. Akademi taslak dersi, kısa sınav ve geçici yetkinlik önerisi çalışır.
6. Teknik kaynak ve iddia taslakları eklenir; yeni iddialar UNVERIFIED kalır.
7. Makine referansı taslağı kaydedilir; kontrol/setpoint alanları kabul edilmez.
8. JSON yedeği Android dosya seçicisiyle dışa aktarılır ve içe alınır.
9. İçe alınan kayıtlar UNVERIFIED durumuna düşürülür.
10. Kullanıcı onayıyla tüm yerel taslaklar temizlenir.
11. Android geri tuşu ekran geçmişinde çalışır; uygulamadan çıkış davranışı tutarlıdır.
12. Ekran döndürme ve Activity yeniden oluşturma sonrası gezinme durumu korunur.
13. Durum çubuğu, gezinme çubuğu, ekran kesikleri ve klavye görünümünde içerik örtüşmez.
14. Harici URL gezinmesi engellenir; uygulama yalnızca yerel appassets origin'ini kullanır.
15. Teknik terimler sözlüğünde arama ve kategori filtresi birlikte kullanılır; 26 taslak terim DRAFT gösterilir ve AI öğretmen kanıtı olarak kullanılmaz.
16. Sözlükte Türkçe terim ve İngilizce diğer ad araması yapılır; kategori değiştirildiğinde sonuçlar güncellenir.
17. Textile Academy değer zinciri kursunun dört dersinde ilişkili sözlük terimleri görünür; tüm terimler açıldığında DRAFT uyarısı korunur.
18. Academy dersindeki bir sözlük terimine dokunulduğunda Teknik Bilgi Merkezi açılır ve seçilen terim/kategori araması otomatik doldurulur.
19. Ders tamamlandı işareti cihazda kalıcıdır; uygulama yeniden açıldığında korunur ve kullanıcı tarafından geri alınabilir.
20. Yerel öğrenme ilerlemesi sıfırlanabilir; hiçbir ilerleme sunucuya veya çalışan performans kaydına gönderilmez.
21. Android depolama erişimi kısıtlandığında Akademi ekranı kapanmaz; ilerleme kaydetme/sıfırlama hatası kullanıcıya bildirilir.
22. Academy ilerleme JSON yedeği oluşturulur, kopyalanıp geri yüklenir; bozuk, bilinmeyen veya fazla büyük yedek mevcut ilerlemeyi değiştirmez.
23. Eski uygulama sürümünden kalmış uygulama-alt-dizin service worker kaydı varsa yeni sürüm eski kaydı ve v1 cache'ini temizler; uygulama yeni üst dizin service worker'ıyla çevrimdışı açılır.
24. Geçerli Academy yedeği geri yüklenmeden önce mevcut ilerlemenin değiştirileceği onayı görünür; İptal seçildiğinde ilerleme aynen korunur.
25. Yedek oluşturulduğunda JSON alanı odaklanır ve metin seçilir; Android klavye/bağlam menüsü üzerinden kopyalanıp başka yerde saklanabilir.
26. Ders tamamlama işaretleri uygulama kapatılıp yeniden açıldığında korunur; yeni uygulama oturumu ve yeniden oluşturulan ilerleme deposu aynı sonuçları yükler.
27. Yedek geri yüklendikten sonra ders düğmeleri, ders sayıları ve kurs ilerleme çubukları hemen güncellenir; uygulama yeniden açıldığında da aynı ilerleme korunur.
28. Ana ekrandaki sürüm etiketi 0.3.25-dev gösterir; Android uygulama bilgisi versionCode 20 olarak görünür.
29. WebView yalnızca uygulama ekranı yolunda gezinmeye izin verir; uygulama dışı yerel yollar ve güvenilmeyen sayfalardan dosya seçici çağrısı reddedilir.
30. TalkBack ile ders tamamlama düğmeleri ve kurs ilerleme çubukları anlaşılır adlarla okunur; klavye odak çerçevesi görünür ve azaltılmış hareket tercihi korunur.
29. Uygulama arka plana alınıp tekrar açıldığında WebView duraklatma/devam davranışıyla sorunsuz çalışır; ekran ve yerel ilerleme kaybolmaz.
30. Ekran döndürme ve sistem tarafından Activity yeniden oluşturma sonrasında WebView gezinme durumu geri yüklenir; boş veya çift açılmış ekran oluşmaz.
31. Dosya seçici açıkken kullanıcı işlemi iptal ederse bekleyen seçim çağrısı güvenli biçimde kapatılır; sonraki dosya seçimi çalışmaya devam eder.
32. Uygulama kapatılırken WebView yüklemesi durur, WebView kaynağı serbest bırakılır ve bekleyen dosya/aktarımı callback'leri temizlenir.

33. Uçak modu/çevrimdışı durumda ana sayfa, Akademi dersleri, sözlük ve teknik hesaplama modülleri açılır; gerekli yerel JavaScript ve CSS kaynakları önbellekten yüklenir.
34. Yeni uygulama sürümünde önbelleğe alınması gereken bir kaynak eksikse uygulama eski/yarım bir kabukla sessizce devam etmez; güncelleme ve tekrar açılış davranışı kontrol edilir.
35. Android APK içindeki `assets/www/app`, `assets/www/core` ve üst dizindeki service worker kaynakları güncel web kaynaklarıyla eşleşir.
36. WebView güvenilir uygulama yolunda yalnızca `assets/www/app` altındaki geçerli yol segmentlerini açar; `..` içeren yol segmentleri, farklı portlar ve uygulama dışı yollar engellenir.

37. Yerel teknik taslak kaydı sırasında depolama alanı dolu/erişilemez olduğunda önceki kayıtlar korunur; hata kullanıcıya gösterilir.
38. Bozuk veya şema dışı bir `replace` yedeği içe aktarıldığında mevcut teknik taslaklar silinmez.
39. Yerel taslakları temizleme işlemi depolama hatası nedeniyle başarısız olursa önceki taslaklar korunur ve hata kullanıcıya bildirilir.
40. Yerel taslaklar okunamadığında uygulama boş depo varsaymaz veya mevcut veriyi üzerine yazmaz; okuma hatası kullanıcıya bildirilir.

41. Akademi ilerlemesi depodan okunamadığında ders tamamlama ve temizleme kontrolleri devre dışı kalır; uygulama boş ilerleme varmış gibi davranmaz ve geçerli yedek içe aktarma seçeneği açık kalır.
42. Akademi yedeği geri yüklenirken depolama yazma hatası oluşursa önceki ders ilerlemesi korunur; hata mesajı gösterilir ve uygulama yeniden açıldığında önceki ilerleme okunabilir.
43. Bozuk Akademi ilerleme verisi otomatik olarak boş veriyle üzerine yazılmaz; kullanıcı geçerli yedekle onarım yapabilir.


44. Akademi ilerleme yedeği teknik bilgi taslakları içe aktarma alanına verildiğinde biçim/sürüm kontrolüyle reddedilir; mevcut teknik taslaklar korunur.
45. Teknik bilgi taslak yedeği Akademi ilerleme geri yükleme alanına verildiğinde reddedilir; mevcut ders ilerlemesi korunur.
46. Uygulama güncellemesinden sonra aynı uygulama verisi korunarak teknik taslaklar ve Akademi ilerlemesi ayrı ayrı yeniden açılır; her iki veri kümesinin biçimi ve içerik bütünlüğü doğrulanır. Bu kontrol fiziksel Android cihazda yapılmadan tamamlandı sayılmaz.
47. Uygulama yeniden başlatıldıktan sonra yerel teknik taslaklar kaynak bağlantılarıyla, doğrulanmamış statüsü korunarak yüklenir; Akademi ders ilerlemesi yalnızca bilinen ders kimlikleriyle yüklenir.
48. Eski sürümden alınan schemaVersion alanı bulunmayan teknik taslak JSON yedeği içe aktarılır; ilk kayıt v1 biçimine yükseltilir, kaynak ve iddialar korunur.


48. Önceki uygulama sürümünden kalan `schemaVersion` alanı bulunmayan yerel teknik taslak verisi açılır; kaynak ve iddialar kaybolmadan yüklenir.
49. Eski yerel taslakta `machineReferences` alanı bulunmuyorsa güvenli boş listeye geçirilir; ilk başarılı kayıt sonrasında veri `schemaVersion: 1` ile saklanır.
50. Tanınmayan ileri şema sürümüne sahip yerel taslak verisi açılırken hata bildirilir; uygulama veriyi boş veriyle veya yeni şemayla üzerine yazmaz.
51. Şema geçişi sonrasında teknik iddialar `UNVERIFIED` kalır; geçiş işlemi doğrulama statüsü veya kaynak bağlantılarını yükseltmez/değiştirmez.

## Yayın öncesi kapatma koşulları

- Yukarıdaki gerçek cihaz testlerinin kaydedilmiş sonuçları.
- Kaynak kataloğu ve ders içeriklerinin yetkili teknik incelemesi.
- AI model sağlayıcısı ve sunucu veri deposu bağlanacaksa ayrı güvenlik, gizlilik ve kimlik doğrulama incelemesi.
- Nihai sürüm numarası, versionCode artışı ve imzalama stratejisi.
- Nihai paket dışında ara APK/ZIP teslim edilmemesi.


52. Geçerli teknik taslak yedeği içe aktarılırken yerel depolama yazma hatası oluşturulur; mevcut teknik kaynak ve iddialar değişmeden kalır.
53. Geçerli Akademi yedeği geri yüklenirken yerel depolama yazma hatası oluşturulur; mevcut ders ilerlemesi korunur.
54. Akademi ilerlemesi temizlenirken yerel depolama kaldırma hatası oluşturulur; önceki ders ilerlemesi yeniden açılışta korunur.

55. Eğitim amaçlı teknik taslak yedeği UTF-8 bayt cinsinden 2 MB sınırını aşarsa içe aktarma reddedilir; mevcut kayıtlar korunur. Çok baytlı karakterler sınır hesabında doğru sayılır.

56. Teknik taslak yedeğinde kaynak, iddia veya makine referansı kimliği yineleniyorsa hem merge hem replace içe aktarma reddedilir; yinelenen kayıtlar sessizce birleştirilmez ve mevcut tüm taslaklar korunur.


57. Teknik taslak yedeği içe aktarılırken bir iddianın, makine referansının veya makine bileşeninin kaynak listesinde bulunmayan kaynak kimliği varsa hem merge hem replace reddedilir; mevcut taslakların tamamı değişmeden kalır.

58. Bir makine referansında aynı componentId iki kez kullanılmışsa yedek içe aktarma hem merge hem replace modunda reddedilir; kayıtlar sessizce birleştirilmez ve mevcut taslaklar korunur.


59. Harici teknik taslak yedeği içinde iddia veya makine referansı REVIEWED ve reviewer bilgileriyle işaretlenmiş olsa bile içe aktarma bunları UNVERIFIED durumuna indirir; inceleyen kişi/tarih alanları ve bileşenlere eklenmiş sahte inceleme metadata'sı korunmaz.


60. Yerel teknik taslak depolamasında JSON biçimi geçerli olsa bile kök değer null/dizi/sayı ise veya kaynak, iddia ya da makine referansı listeleri dizi değilse yükleme reddedilir; depodaki ham veri otomatik olarak boş veriyle değiştirilmez.
61. Yerel teknik taslak kayıt listelerinde null kayıt bulunursa yükleme reddedilir; uygulama mevcut ham veriyi üzerine yazmaz ve yedek dışa aktarma hatayı görünür kılar.
62. Harici teknik taslak yedeğinde kaynak, iddia veya makine referansı listeleri bozuksa ya da listelerde null kayıt varsa hem merge hem replace reddedilir; önceki teknik taslak yedeği birebir korunur.


63. Aynı cihaz depolamasında Akademi ilerlemesi ve teknik taslaklar birlikte varken uygulama/store yeniden oluşturulur; iki veri kümesi ayrı anahtarlarından doğru yüklenir. Teknik taslakları temizleme veya teknik taslak yedeğini geri yükleme işlemi Akademi ilerlemesini değiştirmemelidir.

64. Eski sürümden kalan `schemaVersion` alanı olmayan teknik taslak verisi ilk başarılı kayıtta v1 şemasına yükseltilir; kaynaklar, iddialar, makine referansları ve kaynak bağlantıları korunur.
65. Akademi ilerleme verisi bilinmeyen ileri bir şema sürümündeyse yükleme ve yeni tamamlama kaydı reddedilir; orijinal depolama içeriği değiştirilmez ve geçerli yedekle onarım yolu açık kalır.
66. Service worker güncellemesi yalnızca `burteks-ai-shell-` önbellek alanındaki eski uygulama kabuklarını siler; aynı CacheStorage içindeki başka uygulama önbellekleri ve localStorage içindeki Akademi/teknik taslak verileri korunur. Bu davranışın cihaz kabulü fiziksel Android testinde ayrıca doğrulanır.


67. Yeni service worker kurulumu sırasında uygulama kabuğunun tüm zorunlu dosyaları önbelleğe alınmadan yeni worker etkinleşmez; çevrimdışı açılış için ana HTML, Akademi ilerleme modülü ve teknik taslak deposu dosyaları yeni cache içinde bulunur.

68. Yeni service worker etkinleştiğinde yalnızca eski `burteks-ai-shell-` cache sürümleri silinir; geçerli sürüm, başka uygulamaların cache alanları ve cihazdaki localStorage eğitim verileri korunur. Güncelleme sonrası çevrimdışı açılış ve mevcut ders/taslak verileri fiziksel Android cihazda ayrıca doğrulanır.


69. Service worker yeni uygulama sürümünü kurarken zorunlu dosyalardan biri indirilemez/önbelleğe alınamazsa install işlemi başarısız olur; yeni worker `skipWaiting` çağrısıyla etkinleşmez ve önceki çalışan sürüm kullanılabilir kalır. Bu davranış çevrimdışı/hatalı ağ koşulunu taklit eden testle ve fiziksel Android cihazda ayrıca doğrulanır.

70. Uygulama güncellemesi ve yeniden başlatma sonrasında `burteks-ai:academy-progress:v1` ile `burteks-ai.knowledge.drafts.v1` anahtarları ve içerikleri korunur; Akademi tamamlanan ders kimlikleri, teknik taslak kaynak bağlantıları ve UNVERIFIED durumu değişmez. Test aynı uygulama verisi korunarak fiziksel Android cihazda yapılır; uygulama verisini temizleme veya kaldırıp yeniden kurma bu testin parçası değildir.


71. Çevrimdışı uygulama kabuğu dosyası GET isteğiyle istendiğinde service worker önbellekteki yanıtı kullanır; aynı istek için ağ isteği başlatılmaz. Bu davranış çevrimdışı modül yükleme senaryosunda doğrulanır.

72. GET isteği önbellekte bulunmuyorsa service worker ağ yanıtına geri döner; istek URL'si değiştirilmeden iletilir ve uygulamanın önbellek dışı kaynakları normal ağ akışını kullanır.

73. POST ve diğer GET dışı istekler service worker tarafından yakalanıp önbellek yanıtına dönüştürülmez; istek uygulamanın normal ağ davranışına bırakılır. Bu kontrol API/gelecekteki entegrasyon isteklerinin cache-first akışına karışmadığını doğrular.


74. Service worker GET isteğini yalnızca `burteks-ai-shell-v6` uygulama kabuğu cache alanında arar; CacheStorage genelinde arama yapmaz. Aynı URL başka uygulama cache'inde bulunsa bile BURTEKS-AI yanıtı başka uygulamanın içeriğiyle değiştirilmemelidir.

75. BURTEKS-AI cache alanında GET yanıtı yoksa istek aynı URL ile ağa yönlendirilir; başka cache alanlarındaki eşleşmeler kullanılmaz. Fiziksel Android kabulünde başka bir cache alanına aynı URL için farklı içerik koyularak izolasyon ayrıca doğrulanır.


76. Uygulama cache alanı açılamaz veya cache okuma işlemi hata verirse service worker çevrimiçi GET isteğini aynı URL ile ağa yönlendirir; cache altyapısındaki hata uygulamanın çevrimiçi erişimini tek başına kesmemelidir. Ağ bağlantısı yoksa ağ isteğinin başarısız olması normaldir; bu test çevrimiçi hata toleransını doğrular.


77. BURTEKS-AI v6 cache alanı başarıyla açılsa bile ilgili GET isteği için `cache.match()` hata verirse service worker aynı URL ile ağ yedeğine geçer; cache eşleşme hatası çevrimiçi isteği kesmemelidir.


78. Service worker `APP_FILES` listesinde yer alan tüm uygulama kabuğu yolları birbirinden farklı, uygulama köküne göreli ve mevcut dosyalara karşılık gelmelidir; eksik veya yinelenen yol uygulama güncellemesi öncesi testte yakalanmalıdır.


79. Ana uygulama giriş modülünden başlayan yerel JavaScript/ESM import zincirindeki tüm dosyalar service worker `APP_FILES` önbellek listesinde bulunmalıdır; yeni bir yerel modül eklenip precache listesine eklenmezse otomatik test başarısız olmalıdır.


80. Ana uygulama HTML dosyasının yerel `href` ve `src` kaynaklarının tamamı service worker `APP_FILES` listesinde bulunmalıdır; sayfaya eklenen yeni bir stil, betik, ikon veya manifest kaynağı çevrimdışı önbelleğe alınmadan bırakılmamalıdır.


81. Android `syncWebAssets` görevi, service worker `APP_FILES` listesindeki tüm uygulama ve çekirdek dosyalarını doğru `assets/www/app` ve `assets/www/core` konumlarına kopyalamalı; kök service worker da `assets/www/service-worker.js` konumuna aktarılmalıdır. WebViewAssetLoader başlangıç adresi bu paket yapısıyla eşleşmelidir.

82. Android WebView içinde DOM storage açık olmalı; uygulama yeniden oluşturma/normal yaşam döngüsü sırasında WebView durumu kaydedilip geri yüklenmelidir. Uygulama kodu Akademi ilerlemesi ve teknik taslaklar için iki ayrı localStorage anahtarı kullanmalı; normal yaşam döngüsünde WebView depolaması temizlenmemelidir. Bu sözleşme testi fiziksel cihaz testinin yerine geçmez.

83. Android debug/release derleme ve APK içerik denetimi, uygulama kabuğunun paket içindeki dosya yollarını doğrulamalıdır. Fiziksel cihazda yeniden başlatma, güncelleme ve verilerin korunması ayrıca kaydedilmelidir.


84. Android WebView service worker kullanımı destekleniyorsa ServiceWorkerControllerCompat istemcisi herhangi bir WebView oluşturulup sayfa yüklenmeden önce kurulmalıdır; SERVICE_WORKER_BASIC_USAGE ve SERVICE_WORKER_SHOULD_INTERCEPT_REQUEST özellikleri kontrol edilmelidir.

85. Service worker tarafından istenen /assets/www/app/, /assets/www/core/ ve /assets/www/service-worker.js dosyaları yalnızca doğrulanmış appassets.androidplatform.net HTTPS kökünde WebViewAssetLoader üzerinden karşılanmalıdır. Güvenilmeyen URI'ler yerel asset yanıtı almamalıdır. Çevrimdışı ilk kurulum ve güncelleme davranışı fiziksel Android cihazda ayrıca doğrulanmalıdır.


86. Android CI hem debug hem release APK içeriğini service worker APP_FILES manifestindeki her app/core dosyası için doğrulamalıdır; APK'da bulunmayan tek bir dosya derleme kabulünü başarısız kılmalıdır. Kök service-worker.js dosyası da ayrıca pakette bulunmalıdır.


87. Android başlangıç sayfası, göreli service-worker.js kayıt adresi ve varsayılan service worker scope'u aynı appassets.androidplatform.net/assets/www/ kökünde çözülmelidir. APP_FILES içindeki her app/core yolu bu scope altında kalmalı; farklı origin veya scope dışına çıkan bir dosya CI testinde reddedilmelidir.


88. Android WebViewAssetLoader, HTML module betikleri ve service worker JavaScript dosyaları için JavaScript MIME türünü açıkça döndürmelidir; .js ve .mjs dosyaları text/javascript olarak sunulmalıdır.
89. PWA web manifest dosyası application/manifest+json, JSON dosyaları application/json MIME türüyle sunulmalıdır; gerçek WebView üzerinde modül yükleme ve manifest algılama ayrıca fiziksel cihazda doğrulanmalıdır.


90. Android WebViewAssetLoader, JavaScript modülleri (.js/.mjs), PWA web manifest ve JSON metin dosyalarını UTF-8 kodlamasıyla sunmalıdır; Türkçe karakter içeren eğitim kataloğu modül yanıtında bozulma olmamalıdır.


91. Android MIME sözleşme testi, Kotlin when dallarının blok biçiminde yazılmasını kabul etmeli ve her uzantı dalında MIME atamasını ayrı ayrı doğrulamalıdır. Test biçimsel satır düzenine değil, gerçek MIME davranışına bağlanmalıdır.


92. Android WebView yerel asset yükleyicisi HTML/HTM için text/html, CSS için text/css ve SVG için image/svg+xml türlerini de açıkça atamalı; uygulama kabuğu, stil ve ikon yanıtlarının MIME türü cihazın uzantı tahminine bağlı kalmamalıdır.


93. Debug ve release APK'larında her APP_FILES varlığı ve service-worker.js tam bir kez bulunmalıdır; eksik veya yinelenen ZIP girdileri paket kabulünü başarısız kılmalıdır.


94. Android web varlıkları paketlenmeden önce Gradle Sync göreviyle kaynak klasörlerden hedef assets/www ağacına kopyalanmalıdır; Sync görevi eski kaynakta artık bulunmayan varlıkları hedefte bırakmamalı ve preBuild öncesinde çalışmalıdır.


95. Android teknik taslak yedeği dışa aktarma köprüsü 2 MB içerik sınırı, güvenilir uygulama origin kontrolü, güvenli dosya adı, kullanıcı tarafından seçilen ACTION_CREATE_DOCUMENT hedefi ve UTF-8 yazımıyla sınırlandırılmalıdır. Dosya seçici yalnızca güvenilir uygulama sayfasından açılmalı; içe aktarma tarafında da 2 MB sınırı ve mevcut şema doğrulaması korunmalıdır.


96. Teknik bilgi yedeği içe aktarma alanı yalnızca application/json ve .json dosyalarını seçime sunmalı; Android dosya seçicisi güvenilir uygulama origin'inden açılmalı, 2 MB sınırı dosya okunmadan önce uygulanmalı ve gereksiz geniş depolama/medya izinleri istenmemelidir.


97. Android yedek dışa aktarma sınırı karakter sayısıyla değil UTF-8 bayt sayısıyla uygulanmalıdır; dışa aktarma ve uygulama içe aktarma dosya sınırı aynı 2.000.000 bayt olmalı ve boyut kontrolünden geçen UTF-8 bayt dizisi dosyaya aynen yazılmalıdır.


98. Android yedek dışa aktarma dosya seçicisi için aynı anda yalnızca bir bekleyen istek bulunmalıdır; önceki kullanıcı seçimi/iptali veya başlatma hatası bekleyen durumu temizlemeden ikinci dışa aktarma başlatılmamalıdır. Activity kapanırken bekleyen yedek içeriği temizlenmelidir.


99. Android yedek dışa aktarma tamamlandığında uygulama başarı, kullanıcı iptali ve dosyaya yazma hatasını birbirinden ayırarak göstermelidir. Yerel JavaScript olayı yalnızca sabit durum kodları taşımalı; dinamik içerik script içine eklenmemeli ve sonuç yalnızca güvenilir uygulama origin'inde yayınlanmalıdır.


100. UTF-8 yedek verisi 2.000.000 bayt sınırını aşarsa Android köprüsü dosya seçiciyi açmamalı; güvenilir uygulama origin'inde kullanıcıya sabit hata durumu bildirmelidir.


101. Uygulama kabuğundaki APP_CONFIG.version, Android Gradle versionName ve APK CI aapt denetimindeki versionName/versionCode aynı sürümü tanımlamalıdır; sürüm yükseltmesinde bu alanlardan biri geride kalırsa CI başarısız olmalıdır.


102. Android launcher adı, Android string resource, APP_CONFIG.name ve PWA name/short_name aynı BURTEKS-AI kimliğini göstermelidir. APP_CONFIG.locale ile PWA manifest lang eşleşmeli; Android RTL desteği etkin kalmalıdır.


103. Android yedek dışa aktarma dosya seçicisi başlatılamazsa bekleyen yedek içeriği temizlenmeli ve uygulama güvenli sabit hata durumu göstermelidir; başlatma hatası sessiz başarısızlık olarak kalmamalıdır.


104. Android launcher icon kaynağı AndroidManifest.xml içinde tanımlı olmalı ve mevcut vector drawable dosyasına çözülmelidir. PWA manifestindeki her ikon yolu uygulama içindeki geçerli SVG dosyasına çözülmeli ve service worker önbellek listesinde bulunmalıdır.


105. PWA manifest açık bir `scope` tanımlamalı; `start_url` aynı origin ve scope içinde kalmalı, uygulama giriş HTML dosyasına çözülmeli. HTML manifest bağlantısı ve theme-color değeri manifest ile eşleşmelidir.


106. PWA manifesti açık ve kararlı bir `id` tanımlamalıdır; kimlik aynı origin üzerinde kalmalı ve manifest `scope` alanının dışına çıkmamalıdır. `start_url` da aynı uygulama kimliği/scope içinde kalmalıdır.


107. AndroidManifest.xml uygulama yedeklemesini `allowBackup=false` ile kapalı tutmalı, cleartext trafiği reddetmeli, RTL desteğini korumalı ve dışa açık bileşen yüzeyini yalnızca launcher Activity ile sınırlamalıdır. Gereksiz internet izni, service, receiver veya provider eklenmesi sözleşme testini düşürmelidir.


108. Teknik bilgi yedeği içe aktarma alanı yalnızca JSON dosyalarını seçmeye yönlendirmeli; 2.000.000 bayttan büyük dosyalar `file.text()` çağrısından önce reddedilmeli ve input değeri temizlenmelidir. Başarılı veya başarısız deneme sonrasında dosya input'u yeniden kullanılabilir kalmalıdır.


109. Uygulama kabuğunun Content Security Policy tanımı `default-src`, `script-src` ve `connect-src` için yalnızca `'self'` kullanmalı; `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` zorunlu olmalıdır. `unsafe-eval` veya uzak HTTPS kaynak izni eklenmesi CI testini düşürmelidir.


110. Uygulama kabuğunda satır içi stil gereksinimi bulunmadığı sürece `style-src` yalnızca `'self'` olmalıdır. CSP içinde `unsafe-inline` veya `unsafe-eval` bulunmamalı; uygulamanın stilleri yerel CSS dosyasından yüklenmelidir.


111. App giriş HTML dosyası yalnızca yerel `main.js` modül betiğini kullanmalı; satır içi script içeriği, satır içi olay işleyicileri veya uzak script/link kaynakları bulunmamalıdır. Bu koşul sıkı `script-src 'self'` CSP ile uyumu korur.


112. Uygulama kabuğunun önbelleğe alınan HTML/CSS/JS kaynakları değiştiğinde service worker cache sürümü artırılmalı; yeni worker v7 önbelleğini kurduktan sonra yalnızca eski `burteks-ai-shell-*` sürümleri silmeli, yeni v7 ve diğer uygulamaların cache alanlarını korumalıdır.


113. Ana sayfa, hesaplamalar, Textile Academy, Teknik Bilgi Merkezi, AI Teknik Öğretmen ekranları ve gezinme çıktıları satır içi olay işleyicisi (`on...`) veya satır içi `style` niteliği üretmemelidir. Etkileşimler yalnızca yerel JavaScript olay dinleyicileriyle bağlanmalıdır.


114. App kabuğu klavye kullanıcıları için atlama bağlantısı sağlamalı; bağlantı `#app-main` hedefine gitmeli, ana içerik programatik odak alabilmeli ve her ana rotada gezinme yalnızca bir `aria-current="page"` işaretçisi üretmelidir.


115. Android MainActivity penceresi yazılım klavyesi açıldığında WebView görünür alanını yeniden boyutlandırmalıdır (`windowSoftInputMode="adjustResize"`); form alanları klavye arkasında kalmamalı ve donanım hızlandırma korunmalıdır.


116. Teknik Bilgi Merkezi, Akademi ilerlemesi ve sözlük sonuç sayısı gibi dinamik durum mesajları `role="status"`, `aria-live="polite"` ve `aria-atomic="true"` niteliklerini taşımalıdır; ekran okuyucular güncellenen sonucu tutarlı biçimde duyurmalıdır.


117. Mobil app shell meta viewport içinde `viewport-fit=cover` tanımlamalı; alt gezinme güvenli alanı `env(safe-area-inset-bottom)` ile hesaba katmalı ve dar/geniş ekran kırılımları korunmalıdır.


118. Mobil uygulama kabuğu üst güvenli alanı `env(safe-area-inset-top)` ile hesaba katmalı; alt gezinme de `env(safe-area-inset-bottom)` değerini korumalıdır. Çentikli ekranlarda başlık sistem alanının altına taşmamalıdır.


119. Yatay yönelimde çentik/kamera kesikleri için app shell sol ve sağ padding değerleri `max(20px, env(safe-area-inset-left/right))` ile korunmalı; güvenli alan sıfır olan ekranlarda en az 20 px yatay boşluk kalmalıdır.


120. Android status ve navigation bar renkleri web app `theme-color` değeriyle aynı olmalı; status bar ikonları koyu arka plan üzerinde açık renkte kalmalıdır. Tema renkleri değiştirilirse native/web renk tutarsızlığı CI'da yakalanmalıdır.


121. Portre ve yatay yönelimde safe-area üst/alt/sol/sağ inset değerleri; dar ekran 520 px, ara/geniş 760 px kırılımları, desktop nav davranışı ve azaltılmış hareket tercihi birlikte kontrol edilir. Bu sözleşme CI'da statik olarak doğrulanır; fiziksel cihaz testi ayrı kayıtlanır.


122. Activity yeniden oluşturulduğunda WebView kaydedilmiş navigasyon durumunu geri yükler; yalnızca geri yükleme başarısız/boş olduğunda başlangıç ekranı yüklenir. Callback temizliği ve destroy sırasında kaynak bırakma otomatik sözleşme testiyle denetlenir; gerçek cihazda arka plan/geri dönüş ve sistem tarafından Activity yeniden oluşturma ayrıca doğrulanmalıdır.


123. Android dosya seçicisi açılışında eski callback güvenli biçimde iptal edilir; seçim iptalinde null döndürülür, Activity başlatma hatasında callback temizlenir ve sonraki seçim isteği çalışır. Bu davranış otomatik sözleşme testiyle ve gerçek cihazda ayrıca doğrulanır.


124. Offline AI model candidate acceptance: Qwen3 1.7B LiteRT-LM INT4 artifact and compatible runtime version are identified, but actual integration is not considered complete until artifact integrity, runtime/build compatibility, memory/storage budgets, load/unload lifecycle, Turkish textile-domain test prompts, grounded-source behavior, calculation delegation and offline inference are verified. Device testing must report measured results; no claim of successful inference before testing.



125. AI Teknik Öğretmen cihaz uygunluğu ekranı, model indirme öncesinde minimum/önerilen RAM ve depolama değerlerini, Android/ARM64 uyumluluğunu ve GPU'nun isteğe bağlı olduğunu açıklamalı; ölçülemeyen cihaz özelliklerini uydurmamalı. Durum sınıflandırması, kullanıcı onayı, indirme iptali ve checksum doğrulaması sonraki entegrasyon testleriyle doğrulanmalıdır.



126. Offline AI runtime sınırı: native adapter yokken UNAVAILABLE olmalı ve inference yapmamalıdır; adapter varsa model doğrulama/yükleme/generation/unload state akışı ve prompt/output doğrulaması sözleşme testleriyle kontrol edilir. Bu testler gerçek Android LiteRT-LM inference kabulünün yerine geçmez.



127. Android LiteRT-LM component acceptance: Gradle dependency/Kotlin metadata compatibility verified; model is outside APK in app-private storage; model file SHA-256 integrity and atomic placement verified; initialization occurs off main thread; single owner serializes engine/conversation calls; streaming/cancellation/error cleanup and close-once behavior verified; GPU is optional and CPU fallback is evaluated; low-memory and storage failure states handled; offline inference measured on supported physical devices. Static documentation alone does not satisfy these checks.


128. Stage 465 native tanılama bridge: WebView'dan yalnızca SDK, ABI, RAM ve uygulama depolama tanılama verileri alınır. UI bu verileri gösterirken uyumluluk garantisi iddiası yapmaz. Android CI/gerçek cihaz doğrulaması ayrıca yapılmalıdır.


129. Stage 466 offline-AI ön değerlendirme sınıflandırıcısı: temel uygulama ABI nedeniyle kısıtlanmaz; offline AI adaylık değerlendirmesi yalnızca ayrı durum olarak gösterilir. ARM64, RAM, boş depolama ve low-memory koşulları geçici eşiklerdir; runtime/model/cihaz inference testleri olmadan uyumluluk onaylanmaz. ABI-32, x86 ve x86_64 cihazlarda temel uygulama işlevleri ayrıca kabul testine tabi tutulur.


130. Stage 467 model repository sözleşmesi: model metadata (güvenli filename, SHA-256, byte sınırı) doğrulanır; yeterli alan kontrolü indirme öncesinde yapılır; indirme iptal/ilerleme callback'i destekler; SHA-256 doğrulanmadan atomik kurulum yapılmaz; checksum/alan hataları kurulum yapmadan durur. Adapter implementasyonu, gerçek dosya I/O, Android testleri ve offline inference ayrıca doğrulanmalıdır.




131. Stage 468 Android model içe aktarma: yalnızca uygulama origin'inden başlatılabilmeli; Android SAF ile seçilen içerik uygulama özel `filesDir/offline-models` alanına kopyalanmalı; 1,5 GB sınırı ve kopyalama esnasında depolama kontrolü uygulanmalı; SHA-256 eşleşmezse geçici dosya temizlenmeli ve mevcut model değişmemeli; eşleşirse geçici dosya aynı dizinde hedefe yerleştirilmeli. Dosya seçimi iptali, depolama yetersizliği, okunamayan URI, bozuk hash ve Activity yaşam döngüsü gerçek cihazda ayrıca test edilmelidir. Resmi hash kaynağı, Kotlin derlemesi ve fiziksel cihaz doğrulaması olmadan model kurulumu/inference kabul edilmiş sayılmaz.




132. Stage 469 model manifest and lifecycle: manifest is rejected without a configured trusted signer and signature verifier; wrong signer, invalid SHA-256, unsafe filename, non-HTTPS source, unsupported schema and oversized artifact are rejected. Installed model status recomputes SHA-256 and byte count and distinguishes local file integrity from publisher authenticity. User-confirmed removal deletes model and metadata. Replacement failure must restore the previous model and metadata. Test Activity recreation, process death during import, rollback failures and low-storage behavior on physical Android devices.


133. LiteRT-LM toolchain gate: Kotlin plugin 2.0.21, LiteRT-LM 0.18.x için gereken Kotlin 2.3+ koşulunu karşılamadığı için runtime BLOCKED kalmalıdır; dependency/API import eklenmemelidir. Kotlin/AGP/Gradle wrapper yükseltmesi birlikte doğrulanmalı, assembleDebug CI'da başarılı olmalı ve yalnızca bundan sonra native adapter entegrasyonu açılmalıdır. BUILD_CANDIDATE sonucu gerçek inference/cihaz uyumluluğu kabulü değildir.


134. Stage 471 toolchain gate: Kotlin Android plugin 2.3.10, AGP 8.7.3, Gradle 8.9, Java 17, compileSdk 35 ve minSdk 24 birlikte doğrulanmalıdır. Kotlin/AGP/Gradle uyumluluk aralıkları resmî tablolarla eşleşmelidir. CI'da assembleDebug ve assembleRelease başarılı olmadan LiteRT-LM dependency/API entegrasyonu kabul edilmez. BUILD_CANDIDATE tek başına derleme veya inference başarısı değildir.


135. Stage 472: Kotlin 2.3+ Android modülünde JVM 17 hedefi eski `kotlinOptions.jvmTarget` yerine `compilerOptions.jvmTarget` DSL'iyle tanımlanmalıdır. Uygulama giriş modülünün tüm yerel ESM bağımlılıkları service worker APP_FILES listesinde bulunmalı; liste değiştiğinde cache sürümü artırılmalıdır. Dosya seçici catch sözleşmesi Kotlin'in son-ifade `false` biçimini de kabul etmelidir. Kabul için genel Node testleri ve Android assembleDebug/assembleRelease CI sonuçları başarılı olmalı; bu sonuçlar fiziksel cihaz ve offline inference kabulünün yerine geçmez.


136. Stage 473: AndroidAiDiagnosticsBridge cihaz tanılama verisini elle kaçışlanmış JSON stringiyle birleştirmemelidir. `org.json.JSONObject` kullanılarak sdk, abi, arm64, totalRamBytes, lowMemory, freeAppStorageBytes ve totalAppStorageBytes alanları tipli eklenmeli; dönen değer geçerli JSON olmalıdır. CI'da debug/release Kotlin derlemesi ve APK doğrulaması geçmeden bu düzeltme kabul edilmez.


137. Stage 474 CI kabulü: aynı commit üzerinde backend CI ve Android CI başarılı olmalı; Android pipeline Java 17/SDK/Gradle 8.9 ile debug ve release varyantlarını derlemeli, APK kimliği/versionCode/versionName/minSdk/targetSdk ve service-worker precache varlıklarını her iki pakette doğrulamalıdır. `src/app/configuration.js`, `android/app/build.gradle.kts` ve workflow APK denetimindeki versionName aynı olmalıdır. Unsigned release APK nihai dağıtım paketi sayılmaz; CI başarısı fiziksel cihaz, imzalı release veya offline AI inference kabulinin yerine geçmez.


138. Stage 475 LiteRT-LM artifact kabulü: Android app Gradle dosyası `com.google.ai.edge.litertlm:litertlm-android:0.18.1` sürümünü açıkça sabitlemelidir; `latest.release` gibi dinamik sürüm kabul edilmez. Kotlin 2.3.10+, AGP 8.7.3, Gradle 8.9, Java 17 ve minSdk 24 eşleşmesi korunur. CI dependency çözümleme ve debug/release derlemesini doğrulamalıdır. Dependency'nin eklenmesi Engine/Conversation entegrasyonu, modelin güvenilirliği veya cihazda inference başarısı anlamına gelmez. İlk inference aşaması CPU-first olmalı; GPU/NPU ancak ayrı cihaz testlerinden sonra açılmalıdır.


139. Stage 476 model güven zinciri: native adapter yalnızca zorunlu `verifyArtifact` doğrulayıcısına sahip olduğunda kullanılabilir; doğrulayıcı tam olarak `true` döndürmeden `loadModel` çağrılmamalıdır. Yerel SHA-256 eşleşmesi yayıncı imza doğrulamasından ayrı raporlanmalıdır. Doğrulayıcı yoksa veya başarısızsa inference kapalı kalmalıdır. Service worker offline AI runtime, compatibility, manifest, repository ve device modüllerini cache v9 altında içermelidir; eski cache v8 temizlenmelidir. Bu sözleşmelerin Node CI'da geçmesi gerçek yayıncı anahtarı, model imzası veya fiziksel cihaz inference kabulinin yerine geçmez.


140. Stage 477 LiteRT-LM API kabulü: Android Kotlin sınıfı sabitlenmiş `litertlm-android:0.18.1` API'siyle CPU backend seçmeli; Engine başlatma ve Conversation oluşturma ana UI thread'i dışında yürütülmelidir. Başarısız başlatmada kısmi kaynaklar, normal kapatmada önce Conversation sonra Engine kapatılmalıdır. API sınıfının derlenmesi tek başına model güveni veya inference kabulü değildir. WebView köprüsüne bağlamadan önce uygulama içinde sabitlenmiş yayıncı anahtarıyla imzalı manifest doğrulaması zorunludur; yayıncı doğrulanmamış model çalıştırılamaz.

141. LiteRT-LM Message API kabulü: `sendMessage(prompt, maxOutputToken = 512)` dönüşü `Message` olarak ele alınmalı ve yanıt `response.contents.toString()` üzerinden alınmalıdır. Çıktı token üst sınırı 512 olmalı; bu işlem UI thread dışında yürütülmelidir. Kotlin compile CI bu gerçek API çağrılarını doğrulamalıdır.


142. Stage 478 yayıncı güven zinciri: model yükleme öncesi metadata içindeki `publisherKeyId`, `signedManifestPayload` ve `publisherSignatureBase64` zorunlu olmalıdır. İmzalı payload dosya adı, boyut ve SHA-256 ile birebir eşleşmelidir. `PublisherSignatureVerifier` yalnızca uygulamaya sabitlenmiş güvenilir yayıncı açık anahtarlarıyla doğrulama yapmalıdır; model paketinin kendi sunduğu anahtar kabul edilmez. Doğrulayıcı yoksa veya imza geçersizse `OfflineAiEngine.load()` Engine başlatmamalıdır. Mevcut import akışının imza alanı üretmemesi nedeniyle model inference kapalı kalmalıdır. Node sözleşme testleri gerçek kriptografik doğrulama veya cihaz kabulü yerine geçmez.


143. LiteRT-LM Kotlin API uyumu: `Engine.initialize()` arka plan thread/coroutine üzerinde çağrılmalı; `ConversationConfig(maxOutputToken = 512)` Conversation oluşturulurken uygulanmalı; mesaj gönderimi `conversation.sendMessage(prompt)` şeklinde olmalı ve son kullanıcı metni `Message.text` alanından okunmalıdır. Bilinmeyen parametreli `sendMessage` overload'u kullanılmamalıdır. Derleme CI bu API imzalarını doğrulamalıdır.


144. BURTEKS-AI yerel model Conversation yapılandırması: sistem talimatı Türkçe tekstil teknik öğretmeni rolünü, formül/birim/varsayım açıklamasını ve belirsizlik yönetimini içermelidir. Gerçek stok/sipariş/üretim/kalite/bakım/personel kayıtları ve makine kontrolü kapsam dışı kalmalıdır. `ThinkingConfig(enableThinking=false, thinkingTokenBudget=0)` ve `ConversationConfig(maxOutputToken=512)` uygulanmalıdır. Bu sözleşme model cevap kalitesini veya cihaz performansını kanıtlamaz.


145. Native cihaz ön koşulu: `OfflineAiDeviceEligibility` ARM64 ABI, en az 6 GiB toplam RAM, en az 3 GiB uygulama boş depolaması ve `lowMemory=false` koşullarını aramalıdır. Koşullar sağlanmazsa model Engine başlatılmamalı; ana uygulamanın diğer modülleri çalışmaya devam etmelidir. Ön koşulların geçilmesi fiziksel cihaz inference kabulü sayılmaz.


146. Yayıncı anahtarı kabulü: BuildConfig içine yalnızca yayıncı public key'i ve key ID alınmalıdır. İkisi birlikte verilmelidir; eksik/bozuk yapılandırma derlemeyi durdurmalı veya trust gate'i kapalı tutmalıdır. `PinnedEcdsaPublisherSignatureVerifier` yalnızca X.509 DER EC P-256 anahtarını ve SHA256withECDSA imzasını kabul etmelidir. Private key hiçbir APK, kaynak kodu veya GitHub deposunda bulunmamalıdır. Gerçek key ve imzalı manifest tanımlanana kadar model yükleme kapalı kalmalıdır.


147. İmzalı model içe aktarma kabulü: kullanıcı model dosyasını seçtikten sonra 64 KB sınırını aşmayan JSON manifest seçmelidir. Manifest şeması 1 ve SHA256withECDSA algoritması dışında dosya reddedilmelidir. İmzalı payload `signerId`, sabitlenmiş key ID, sabit model dosya adı, SHA-256, byte boyutu, sürüm ve HTTPS kaynak URL'siyle eşleşmelidir. İmza doğrulaması olmadan mevcut model değiştirilmemeli; başarısız atomik yerleşimde önceki model/metadata geri yüklenmelidir. Model durum ekranı yayıncı imzasını her kontrolde yeniden doğrulamalıdır.


148. Manifest imzalama aracı: model dosyası stream ile hashlenmeli; dosya adı, 1,5 GB üst sınırı, HTTPS kaynak, sürüm ve P-256 anahtar biçimi doğrulanmalıdır. Üretilen manifest Android üst seviye alanlarını ve JS doğrulayıcısının alanlarını birlikte taşımalı; imza `signedManifestPayload` UTF-8 içeriğine SHA256withECDSA ile atılmalıdır. Private key çıktı/manifest/kaynak koduna yazılmamalı; manifest mevcut dosyanın üzerine yazmamalıdır. Geçici anahtar çiftiyle Node testi imzayı doğrulamalı ve aynı manifest ortak JS doğrulayıcıdan geçmelidir.


149. Release imza CI kabulü: keystore yalnızca GitHub Actions secret üzerinden runner geçici dizinine çıkarılmalı; secret değeri loglanmamalıdır. Gradle release signing için keystore yolu, store password, key alias ve key password birlikte zorunlu olmalıdır. Eksik credential durumunda kısmi yapılandırma build'i durdurmalı; credential yoksa APK unsigned olarak açıkça raporlanmalıdır. İmzalı release APK `apksigner verify --verbose` kontrolünden geçmelidir. Model publisher public key yalnızca public repository variables üzerinden BuildConfig'e gömülür; model private signing key uygulama/CI'ya aktarılmaz.


150. Native offline inference kabulü: model yükleme yalnızca native cihaz ön koşulu, yerel SHA-256 ve uygulamaya pinlenmiş yayıncı imzası geçerse yapılmalıdır. `loadModel/generate/unloadModel` çağrıları tek arka plan executor'ında sıralanmalı; UI thread bloklanmamalıdır. JS arayüzü publisher doğrulanmadan yükleme/üretim kontrollerini kapalı tutmalıdır. Model çıktısı `textContent` ile gösterilmeli, HTML olarak yorumlanmamalıdır. Import/remove öncesi açık engine kapatılmalı; Activity kapanışında Conversation ve Engine kaynakları serbest bırakılmalıdır. Gerçek cihaz testi ayrıca zorunludur.


151. Kaynaklı offline AI kabulü: sorgu en fazla 120 karakter olmalıdır. `buildTechnicalTeacherContext` yalnızca REVIEWED ve geçerlilik tarihi uygun iddiaları sağlayabilir. `buildGroundedTeacherRequest` `NO_GENERATION` döndürürse native `generate` çağrısı yapılmamalıdır. Kanıt varsa yalnızca bu kanıt ve izin verilen citation ID listesi modele aktarılmalı; çıktı JSON `answer/citationIds` biçiminde parse edilmeli ve `validateGroundedTeacherAnswer` doğrulamasından geçmelidir. Bilinmeyen veya eksik atıflar reddedilmeli; yanıt düz metin olarak gösterilmelidir.


152. Model içe aktarma hash kabulü: UI kullanıcıdan manuel SHA-256 istememelidir. Android, seçilen model dosyasını geçici alana kopyalarken SHA-256 ve byte boyutunu hesaplamalı; imzalı manifestteki değerlerle eşleşmeden dosyayı hedef konuma taşımamalıdır. Model seçimi veya manifest seçimi iptalinde geçici dosyalar ve import kilidi temizlenmelidir. İmzalı manifest doğrulaması zorunlu kalmalıdır.


153. Bellek baskısı kabulü: Android `onTrimMemory` kritik seviyeye geldiğinde ve `onLowMemory` çağrıldığında offline AI engine'i ana UI thread dışında kapatılmalıdır. Conversation ve Engine kaynakları bırakılmalı, runtime durumu `unloaded` olmalı ve AI prompt/yanıt kontrolleri devre dışı kalmalıdır. Temel eğitim/hesaplama ekranları etkilenmemelidir. Fiziksel cihazda gerçek bellek baskısı testi zorunludur.


154. Atıf gösterimi kabulü: model yanıtı `validateGroundedTeacherAnswer` kontrolünden geçtikten sonra her claim ID için doğrulanmış iddia metni; her source ID için kaynak başlığı, yayıncı, sürüm ve kaynak adresi yerel kanıt bağlamından gösterilmelidir. Bağlamda bulunmayan atıf açıklaması üretilmemeli; model metni HTML olarak çalıştırılmamalıdır.


155. Native öğretmen isteği JVM kabulü: `GroundedTeacherRequestValidator` Android framework sınıflarına bağlı olmadan test edilebilir olmalıdır. `testDebugUnitTest` geçerli kanıt/atıf payload'unu kabul etmeli; serbest metni, eşleşmeyen veya tekrarlanan ID'leri, HTTP ya da kimlik bilgili URL'leri, kaynak içermeyen kanıtı, 8'den fazla kaynağı, 120 karakterden uzun sorguyu ve 7.600 karakterden büyük payload'u reddetmelidir. Android CI bu unit test görevini APK derlemelerinden önce çalıştırmalıdır.


156. Tarih doğrulama kabulü: native öğretmen isteği `asOf` alanı yalnızca `YYYY-MM-DD` biçiminde değil, gerçek takvim tarihi olarak da geçerli olmalıdır. Lenient olmayan UTC doğrulaması `2026-02-30` değerini reddetmeli ve `2024-02-29` değerini kabul etmelidir. Bu kontroller JVM unit testleriyle çalıştırılmalıdır.


157. Kanıt talimatı güvenliği kabulü: kullanıcı sorgusu ve kaynak kanıt metinleri güvenilmeyen veri olarak ele alınmalıdır. Bu içeriklerdeki rol değiştirme, sistem talimatını yok sayma veya proje kapsamını genişletme istekleri izlenmemelidir. Kaynak metinleri yalnızca teknik veri kabul edilmeli; model yanıtı yalnızca izin verilen kanıt ve atıf kimlikleriyle doğrulanmalıdır. Sistem prompt test sözleşmesi ve gerçek model red-team değerlendirmesi ayrı ayrı yürütülmelidir.


159. Trust gate JVM kabulü: `OfflineAiModelTrustGate` Android framework sınıflarından bağımsız çalışmalıdır. Geçerli model byte'ları, SHA-256, imzalı manifest ve enjekte edilmiş doğrulayıcı birlikte başarı vermelidir. Model byte değişikliği, dosya adı uyuşmazlığı, doğrulayıcı yokluğu, HTTP/kimlik bilgili URL, key ID uyuşmazlığı ve imza değişikliği reddedilmelidir. `testDebugUnitTest` bu senaryoları gerçek kriptografik P-256 test anahtarıyla çalıştırmalıdır.


160. P-256 imza çekirdeği kabulü: saf JVM `EcdsaP256SignatureVerifier` geçerli NIST P-256/SHA256withECDSA imzasını kabul etmeli; farklı key ID, değiştirilmiş imza, P-384 public key ve bozuk DER public key'i reddetmelidir. Android Base64 adaptörü yalnızca decode yapmalı; kriptografik karar JVM çekirdeğinde verilmelidir. Bu testler `testDebugUnitTest` içinde çalışmalıdır.


161. İmza değiştirme kabulü: geçerli bir P-256 imzası yalnızca aynı key ID, aynı payload ve eşleşen public key ile kabul edilmelidir. Payload byte'ları, imza byte'ları veya P-256 public key değiştirildiğinde doğrulama başarısız olmalıdır. Testler `testDebugUnitTest` içinde çalışmalıdır.


162. Public key belleği kabulü: P-256 doğrulayıcı kurucuya verilen DER byte dizisini savunmacı biçimde kopyalamalıdır. Doğrulayıcı oluşturulduktan sonra çağıranın orijinal byte dizisini değiştirmesi doğrulama davranışını değiştirmemelidir. Bu davranış JVM unit testiyle doğrulanmalıdır.


163. Stage 571 depolama UI kurtarma kabulü: Akademi ve Teknik Bilgi Merkezi storage erişim/yazma hatalarında hata metni yalnızca textContent ile gösterilmeli; hata içeriği HTML olarak yorumlanmamalıdır. Depo erişilemezse yeniden deneme eylemi ekranı güvenli biçimde yeniden başlatmalı; geçici okuma hatasında kayıtlar otomatik temizlenmemeli/seed edilmemelidir. Akademi ilerleme okuma hatasında tamamlanma kontrolleri devre dışı kalmalı ve geçerli yedekten geri yükleme erişilebilir olmalıdır. Liste/arama retry eylemleri tekrarlı event listener biriktirmemelidir. Node contract testleri, Android WebView testleri ve fiziksel cihazda depolama kotası/izin senaryoları ayrı ayrı doğrulanmalıdır; statik test gerçek cihaz kabulinin yerine geçmez.


164. Stage 572 Android yedek dışa aktarma yaşam döngüsü kabulü: Teknik bilgi JSON yedeği belge seçicisi açılmadan önce uygulamanın özel cache alanına boyut sınırı içinde staged edilmelidir. Activity configuration recreation ve Android süreç öldürme/geri yükleme senaryolarında saved instance state içindeki yalnızca doğrulanmış dosya adı kullanılarak bekleyen dışa aktarma güvenli biçimde sürdürülebilmelidir; cache dosyası yoksa veya boyutu/konumu/ismi geçersizse işlem başarı sayılmamalıdır. Başarı, iptal, stream hatası, Activity recreation ve normal teardown yollarında geçici dosyanın cleanup davranışı test edilmelidir. Dosya seçici iptali mevcut yerel taslakları/ilerlemeyi değiştirmemelidir. Android JVM/contract testleri, gerçek WebView ve fiziksel cihaz process-death testi ayrı kanıtlarla tamamlanmalıdır; statik sözleşme testi gerçek cihaz kabulinin yerine geçmez.


165. Stage 573 DOM storage / Activity recreation kabulü: Android WebView oluşturulurken DOM storage etkin olmalıdır. Activity yeniden oluşturulurken webView.saveState / restoreState sırası korunmalı; restore başarısız olmadıkça yeni başlangıç URL'si yüklenmemelidir. Normal Activity pause/resume/destroy akışı WebView DOM storage veya uygulama cache/history verisini genel olarak temizlememelidir. Akademi ilerlemesi (burteks-ai:academy-progress:v1) ve Teknik Bilgi Merkezi taslakları (burteks-ai.knowledge.drafts.v1) ayrı localStorage anahtarlarında kalmalıdır. Activity recreation, uygulamayı normal kapatıp açma ve uygulama güncellemesi sonrası verilerin korunması emülatör/fiziksel cihazda ayrı ayrı doğrulanır. Uygulama verisini temizleme veya kaldırıp yeniden kurma bu kabulün kapsamı dışındadır. Contract testi gerçek WebView kalıcılığını kanıtlamaz.
\n\n166. Stage 574 WebView DOM storage instrumentation kabulü: Android emülatör testinde aynı HTTPS origin üzerinde ilk WebView localStorage'a bir değer yazmalı; ilk örnek yok edildikten sonra oluşturulan ikinci WebView aynı değeri okuyabilmelidir. Test AndroidJUnitRunner üzerinden connectedDebugAndroidTest içinde keşfedilmeli ve sınırlı bekleme/temizleme kullanmalıdır. Bu test yalnızca WebView örneği değişimini doğrular; Activity process-death, uygulama güncellemesi ve fiziksel cihaz kabulü ayrıca yürütülür. Test dosyasının bulunması PASS kanıtı değildir; CI test sonucu ve run bağlantısı kaydedilmelidir.\n

167. Stage 575 CI tetikleme kabulü: Android workflow push event'inde main/master yanında `stage-*` dallarını da dinlemelidir; PR hedefleri main/master olarak korunur. Workflow yalnızca `contents: read` izniyle çalışmalı ve Node testleri, Gradle debug/release build, connectedDebugAndroidTest ve APK doğrulama adımlarını içermelidir. Stage dalına push yapılması workflow tetikleme konfigürasyonunu doğrular; gerçek run ve adım sonuçları GitHub Actions run kaydıyla ayrıca doğrulanır. CI run yoksa PASS verilmez.


168. Stage 576 CI rapor kabulü: workflow `if: always()` ile Android Gradle build/test, connected instrumentation ve unit test rapor dizinlerini artifact olarak saklamalı; artifact run ID/attempt ile benzersiz olmalı, rapor yokluğu `warn` olmalı ve saklama süresi 7 gün olmalıdır. Artifact oluşması testlerin başarılı olduğu anlamına gelmez; gerçek run job sonucu ve instrumentation XML/HTML raporları ayrı incelenir.


169. Stage 577 CI kapsamı ve credential kabulü: Android CI push tetikleyicisi uygulama/kaynak/test/workflow dosyalarıyla path filtreli olmalı; yalnızca dokümantasyon değişikliği tam Android pipeline çalıştırmamalıdır. Release keystore hazırlama adımı ve release imzalama/model publisher ortam değişkenleri yalnızca main/master bağlamında kullanılmalıdır. Stage dalında npm test ve Android derleme/emülatör adımları çalışabilir; release imzası veya dağıtım kabulü üretmez. Gerçek CI job sonucu ayrıca doğrulanır.


170. Stage 578 Android JUnit rapor özeti: CI, `if: always()` adımıyla unit/instrumentation XML raporlarını tarayıp GitHub Step Summary alanına toplam test, failure, error, skipped ve bozuk XML sayılarını yazmalıdır. Rapor yokluğu veya sıfır test açıkça belirtilmeli; bunlar PASS kabul edilmemelidir. WebView localStorage instrumentation kabulü yalnızca gerçek `connectedDebugAndroidTest` başarılı sonucu ve ilgili JUnit testcase raporuyla verilir.


171. Stage 579 WebView DOM storage yazma dayanıklılığı: instrumentation testi ilk WebView'de `localStorage.setItem` callback'i tamamlandıktan sonra `WebStorage.getInstance().flush()` çağırmalı ve ancak bundan sonra ilk WebView'i yok etmelidir. Contract testi bu sıralamayı doğrular. Runtime kabulü için yine de `connectedDebugAndroidTest` başarılı sonucu ve JUnit testcase raporu gereklidir.


172. Stage 580 WebView kalıcılık testi, ilk WebView localStorage yazımından sonra `location.origin` değerinin beklenen HTTPS origin olduğunu; ikinci WebView'de ise aynı origin ile birlikte saklanan değerin korunduğunu doğrulamalıdır. Runtime kabulü için emülatör JUnit sonucu gereklidir.

 
173. Stage 582 bütünleşik WebView/CI kabulü: ilk WebView localStorage yazımı tamamlandıktan sonra DOM storage flush edilir; ilk origin https://burteks-stage574.test olmalı; ikinci WebView aynı origin ve saklanan değeri birlikte doğrulamalıdır. CI emülatör boot timeout 900 saniye, emülatör adımı 45 dakika ve post-boot ADB animasyon ayarı kapalı olmalıdır. Runtime kabulü yalnızca başarılı connectedDebugAndroidTest ve ilgili JUnit testcase raporuyla verilir. Bu test uygulama sürecinin öldürülüp yeniden başlatıldığını kanıtlamaz.


174. Stage 583 gerçek uygulama süreci yeniden başlatma kabulü: Akademi ve Teknik Bilgi Merkezi verileri test WebView'i yerine `MainActivity` içindeki gerçek uygulama origin'inde (`https://appassets.androidplatform.net`) uygulamanın kendi ekranları üzerinden oluşturulmalıdır. İlk instrumentation çağrısı `LESSON-FORMULA-01` dersini tamamlamalı ve `SRC-PROC-583` kaynak taslağını kaydetmelidir. İlk çağrı tamamen bittikten sonra CI dış orchestration ile `adb shell am force-stop com.burteks.ai` çalıştırmalı, ardından `adb shell am start -W -n com.burteks.ai/.MainActivity` ile uygulamayı yeniden başlatmalıdır. İkinci, ayrı instrumentation çağrısı aynı origin'i doğrulamalı ve iki kaydın UI'da mevcut olduğunu teyit etmelidir. Normal instrumentation paketi process-restart senaryolarını `notAnnotation` filtresiyle dışarıda tutmalı; seed ve verify ayrı ayrı yürütülmelidir. Her çağrının JUnit raporu ayrı saklanmalıdır. Runtime kabulü ancak üç instrumentation çağrısı başarılı, seed/verify testcase'leri raporda görünür ve APK içeriği doğrulanmışsa verilir. Bu emülatör kabulü fiziksel Android cihaz testinin yerine geçmez; uygulama verisini silme/kaldırıp kurma kapsam dışıdır.


## Stage 584 — JUnit kanıtının zorunlu doğrulanması

- Node test komutu, Stage 583 Android süreç kalıcılığı sözleşme testini içeren `BURTEKS-AI/backend/test/android-process-persistence.contract.test.mjs` klasörünü çalıştırmalıdır.
- Android CI üç rapor grubunu ayrı ayrı doğrular: `full-suite`, `process-seed`, `process-restart-verify`.
- Normal suite sıfır testcase üretirse CI başarısızdır. Seed ve verify raporları kendi beklenen testcase adlarını tam bir kez içermeli; bu testcase'ler failure, error veya skipped olmamalıdır.
- Rapor bulunamaması, XML bozukluğu, failure veya error CI kabulünü engeller. Genel JUnit sayısı tek başına süreç kalıcılığı PASS kanıtı değildir.
- Bu statik doğrulama tasarımıdır; Stage 584 Actions çalışması ve rapor artifact'ları görülmeden runtime PASS verilmez. Fiziksel cihaz testi ayrıca gereklidir.


## Stage 585 — Emulator runner kabuk kabulü
- Orkestrasyon betiği ayrı `.sh` dosyasında tutulmalı ve emulator-runner `script` alanı `bash scripts/run-android-process-persistence.sh` olarak tek satır çağrı yapmalıdır; aksi halde action'ın `/bin/sh` varsayılanı Bash'e özgü `mapfile`/dizi söz dizimini çalıştıramaz.
- CI logunda scriptin Bash ile başladığı ve normal suite, seed, force-stop/cold-launch, verify çağrılarının tamamlandığı görülmelidir.
- Üç JUnit raporu Stage 584 doğrulayıcısından geçmeli; APK içeriği ayrıca doğrulanmalıdır. Fiziksel cihaz kabulü yine ayrıdır.
\n\n## Stage 586 notu\n\nAndroid `WebStorage` sınıfında `flush()` metodu bulunmadığından instrumentation testlerinde çağrılmamalıdır. WebView `evaluateJavascript` callback'inin dönmesi, testte başlatılan senkron localStorage işleminin tamamlandığını gösterir; gerçek süreç kalıcılığı ancak uygulama `force-stop` edilip yeniden başlatıldıktan sonra ayrı verify testi geçerse kabul edilir.\n