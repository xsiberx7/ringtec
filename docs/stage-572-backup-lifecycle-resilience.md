# Stage 572 — Yedekleme ve Android Activity yaşam döngüsü dayanıklılığı

## Amaç
Teknik bilgi yedeği dışa aktarılırken Android dosya seçicisinin Activity'yi yeniden oluşturması veya uygulama sürecinin bellek baskısı altında sonlandırılması durumunda bekleyen yedek içeriğini kaybetmemek. İptal edilen dosya seçimlerinde mevcut eğitim taslaklarının korunmasını açıkça bildirmek.

## Değişiklikler
- Android dışa aktarma köprüsü, yedek içeriğini 2 MB sınırı içinde uygulamanın özel cache alanındaki geçici JSON dosyasına yazar. İçerik Bundle içine kopyalanmaz.
- Bekleyen geçici dosyanın yalnızca doğrulanmış dosya adı Bundle içine kaydedilir; Activity yeniden oluşturulduğunda dosya adı biçimi, cache klasörü üst dizini, dosya varlığı ve boyut sınırı yeniden doğrulanır.
- Activity recreation sırasında geçici yedek dosyası korunur; dosya seçici sonucu geldiğinde başarı/iptal/hata ayrımı yapılır ve geçici dosya temizlenir.
- Dışa aktarma başlatma hatasında ve başarısız geçici dosya yazımında dosya temizlenir; uygulama normal biçimde kapatılırken bekleyen geçici dışa aktarma dosyası silinir.
- Dosya akışları her iki hata yönünde de `use` bloklarıyla kapatılır; kopyalama yalnızca sınırı doğrulanmış staged dosyadan yapılır.
- Teknik Bilgi Merkezi yedek dosyası seçimi iptal edildiğinde kullanıcıya mevcut yerel taslakların korunduğu açıkça bildirilir.
- Android wrapper contract testleri Activity recreation, bekleyen yedek dosyasının kaydedilip geri alınması, cleanup, iptal ve hata bildirimlerini denetleyecek şekilde genişletildi.

## Değişen dosyalar
- `android/app/src/main/java/com/burteks/ai/MainActivity.kt`
- `src/app/main.js`
- `BURTEKS-AI/backend/test/android-wrapper.contract.test.mjs`
- `docs/stage-572-backup-lifecycle-resilience.md`
- `docs/PROJECT_STATE.md`
- `docs/PROJE_DURUMU.md`
- `docs/ANDROID_KABUL_TEST_PLANI.md`

## Doğrulama durumu
- Kaynak dosyalar ve sözleşme testleri GitHub çalışma dalına kaydedildi.
- Bu oturumda Node testleri, Gradle/Kotlin derlemesi, Android CI, WebView veya fiziksel cihaz testleri çalıştırılmadı.
- Dolayısıyla kod incelemesi ve test eklenmesi, test PASS veya Android kabulü anlamına gelmez.

## Sınırlar ve riskler
- Geçici yedek dosyası Android uygulamasının özel cache alanındadır; işletim sistemi aşırı depolama baskısında cache dosyalarını silebilir. Böyle bir durumda işlem başarı sayılmaz; kullanıcıdan yedeği yeniden oluşturması istenir.
- Activity recreation sırasında dosyanın korunması, Android'in kaydedilmiş instance state'i geri sağlamasına bağlıdır. Süreç öldürme/geri yükleme davranışı gerçek cihazda doğrulanmalıdır.
- Bu geçici dosya kalıcı yedek değildir; kalıcı yedek yalnızca kullanıcının seçtiği belge sağlayıcısına başarılı yazımdan sonra oluşur.
- Uygulamanın yerel eğitim ilerlemesi ve teknik bilgi taslakları ayrı depolama anahtarlarında kalır. İptal, başarısız dışa aktarma veya ekran yeniden oluşturma bu kayıtları temizlemez.
- Proje kapsamı değişmez: canlı fabrika operasyonu veya gerçek stok/sipariş/üretim/kalite/bakım yönetimi eklenmez.

## Sonraki aşama
Stage 573: Android WebView DOM storage kalıcılığı ve uygulama süreci yeniden oluşturma senaryolarını gerçek Android testleriyle doğrulayacak kabul kapılarını incelemek; test altyapısı mevcut değilse önce çalıştırılabilir JVM/contract kontrolleri ve açık cihaz test prosedürü eklemek.
