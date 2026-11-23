# Stage 574 — WebView DOM storage için Android emülatör testi

## Amaç
Stage 573'teki kaynak kod sözleşmelerini tamamlayarak Android WebView'in gerçek DOM storage davranışını Android instrumentation testine taşımak.

## Uygulama
- `android/app/src/androidTest/java/com/burteks/ai/WebViewDomStoragePersistenceTest.kt` eklendi.
- Test, Android ana iş parçacığında aynı HTTPS origin'i kullanan ilk WebView'i açar, DOM storage'ı etkinleştirir ve localStorage'a işaretçi değer yazar.
- İlk WebView kapatılıp yok edildikten sonra aynı uygulama bağlamında ikinci WebView oluşturulur; aynı origin'den localStorage değeri okunur ve eşitlik doğrulanır.
- Test beklemeleri sınırlı süreli latch kullanır ve WebView örneklerini finally bloklarında kapatır.
- Node wrapper contract testine instrumentation dosyasının, AndroidJUnitRunner/JUnit bağımlılıklarının ve CI emülatör görevinin birbirine bağlı olduğunu kontrol eden sözleşme eklendi.
- Mevcut Android CI workflow'u `connectedDebugAndroidTest` çalıştırıyor; yeni test bu görevin test keşif alanına eklenmiş durumda. Workflow yalnızca main/master hedefli push/PR olaylarında çalışır veya manuel tetiklenir. Bu özellik dalındaki commit için workflow otomatik çalışmış sayılmaz.

## Sınırlar
Bu test WebView örneği değiştirildikten sonra aynı origin localStorage davranışını ölçer. Tam Activity process-death/OS process recreation, güncelleme sonrası veri korunumu ve fiziksel cihaz farklılıkları ayrıca kabul testidir. Test kodunun eklenmesi testin çalıştırıldığı veya geçtiği anlamına gelmez.

## Test ve kabul durumu
- Instrumentation testi ve Node sözleşmesi eklendi.
- Bu oturumda Node, Gradle, Kotlin veya emulator komutları çalıştırılmadı.
- GitHub Actions status/workflow kayıtları ayrıca kontrol edilecek; boş sonuç başarı kanıtı değildir.
- Sonuç: **BEKLEMEDE**.

## Emülatör/cihaz kabul adımları
1. Android CI'da `testDebugUnitTest` ve `connectedDebugAndroidTest` görevlerinin başarılı tamamlandığını doğrula.
2. Emülatörde Akademi ilerlemesi ve Teknik Bilgi Merkezi taslağı oluştur; Activity recreation sonrası her iki kaydı uygulama ekranlarından doğrula.
3. Uygulamayı normal kapatıp tekrar aç; kayıtların korunduğunu doğrula.
4. Güncelleme senaryosunda uygulama verisini koruyarak yeni sürümü yükle ve kayıtları doğrula.
5. Sonuçları cihaz/API seviyesi, Android System WebView sürümü, uygulama sürümü ve CI run bağlantısıyla kaydet.

## Sonraki aşama
Stage 575 — Android CI'nin gerçek çalıştırma kanıtlarını ve instrumentation test sonuçlarını incele; test derleme/çalışma hatası varsa düzelt, yoksa Activity seviyesindeki recreation test kapsamını değerlendir.
