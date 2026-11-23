# Stage 571 — Yerel depolama hatalarının arayüzde güvenli yönetimi

## Amaç
Akademi ilerlemesi ve Teknik Bilgi Merkezi yerel depolama hatalarının kullanıcıya açık, güvenli ve kurtarılabilir biçimde aktarılması; başarısız işlemlerin başarı gibi gösterilmemesi.

## Değişiklikler
- Uygulama giriş katmanına ortak `showStorageStatus` yardımcı işlevi eklendi. Mesajlar DOM `textContent` ile yazılır; hata metni HTML olarak yorumlanmaz.
- Akademi ilerleme deposu kullanılamadığında kullanıcıya yeniden deneme eylemi sunulur. Okuma hatasında ders ilerleme kontrolleri devre dışı kalır; geçerli yedekten geri yükleme yolu korunur.
- Akademi ilerleme görünümü tekrar okunurken hata oluşursa durum alanında tekrar okuma eylemi gösterilir.
- Teknik Bilgi Merkezi deposu ilk açılışta kullanılamazsa ekranı yeniden başlatıp depoyu yeniden edinmeye yarayan eylem gösterilir.
- Teknik Bilgi Merkezi kayıt listesi ve arama hatalarında ilgili okuma/arama işlemini tekrar deneyen kontroller sunulur.
- Tekrar deneme eylemleri tek kullanımlık event listener ile bağlanır; depolama hatası başarı mesajına dönüştürülmez.
- Yeni statik contract testleri güvenli metin gösterimini, retry bağlantılarını ve unavailable-store toparlanma yolunu kontrol eder.

## Değişen dosyalar
- `src/app/main.js`
- `BURTEKS-AI/backend/test/storage-ui-resilience.contract.test.mjs`
- `docs/stage-571-storage-ui-resilience.md`
- `docs/PROJECT_STATE.md`
- `docs/PROJE_DURUMU.md`
- `docs/ANDROID_KABUL_TEST_PLANI.md`

## Test ve doğrulama
- Yeni test dosyası GitHub deposuna eklendi.
- Bu çalışma ortamında Node testleri, CI, Android debug/release derlemesi, WebView ve fiziksel cihaz testleri çalıştırılmadı.
- Bu nedenle kod değişikliği kaydedilmiş olsa da test/CI/Android kabulü doğrulanmış sayılmaz.

## Bilinen sınırlar
- Yeniden deneme, tarayıcı/WebView depolama erişimini tekrar dener; dolu depolama kotasını veya işletim sistemi izinlerini kendiliğinden düzeltmez.
- Bozuk/uyumsuz veri otomatik silinmez veya varsayılan veriyle üzerine yazılmaz.
- Kullanıcıya gösterilen hata metinleri teknik içeriği güvenli metin olarak gösterir; uygulama kapsamı veya veri işleme modeli değişmez.

## Sonraki aşama
Stage 572: uygulama genelindeki diğer yerel kalıcılık ve dışa/içe aktarma akışlarının hata durumlarını taramak; özellikle yedek dosyası üretimi, dosya seçimi iptali ve yeniden açılış sonrası tutarlılık için ortak kabul testlerini genişletmek.
