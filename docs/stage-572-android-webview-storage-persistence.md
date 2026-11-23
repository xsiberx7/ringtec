# Stage 572 — Android WebView yerel depolama kalıcılığı

## Amaç
Android Activity yeniden oluşturulduğunda WebView'in aynı uygulama origin'indeki yerel eğitim verilerini koruduğunu uçtan uca instrumentation testiyle doğrulamak.

## Değişiklik
- `android/app/src/androidTest/java/com/burteks/ai/WebViewStoragePersistenceTest.kt` eklendi.
- Test, Akademi'de bir dersi tamamlandı olarak işaretler ve `burteks-ai:academy-progress:v1` anahtarındaki verinin yazıldığını doğrular.
- `ActivityScenario.recreate()` sonrasında Akademi ekranına dönerek tamamlanma işaretinin yeniden yüklendiğini doğrular.
- Aynı test Teknik Bilgi Merkezi'ne eğitim amaçlı kaynak taslağı ekler; Activity yeniden oluşturulduktan sonra kaynak taslağının listede kaldığını doğrular.
- Ekran geçişleri ve WebView yüklenmesi sabit bir tek bekleme süresine bağlanmadan sınırlı süreli polling ile beklenir.

## Kapsam ve güvenlik
- Yalnızca uygulamanın yerel WebView depolama alanı test edilir.
- Gerçek stok, sipariş, üretim, kalite, bakım veya fabrika operasyon kaydı eklenmez.
- Test verileri eğitim amaçlıdır; kaynak/iddia doğrulama statülerini değiştirmez.
- Ara APK/ZIP veya dağıtım dosyası üretilmez.

## Doğrulama durumu
- Test kaynak dosyası ayrı `stage-572-android-webview-storage-persistence` dalına kaydedildi.
- Test henüz CI'da veya emülatörde çalıştırılmış değildir.
- Main dalındaki mevcut Android CI run `45216712294` hâlâ emülatör adımındadır; bu yeni dal mevcut çalışmayı değiştirmez veya iptal etmez.
- Başarı, ilgili dal için Android CI ve emülatör testleri tamamlandıktan sonra ilan edilecektir.
- Fiziksel Android cihaz kabulü ayrıca gereklidir.
