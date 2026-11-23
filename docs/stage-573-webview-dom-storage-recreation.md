# Stage 573 — Android WebView DOM storage ve Activity yeniden oluşturma sözleşmesi

## Amaç
Android WebView Activity yeniden oluşturulduğunda gezinme durumunun geri yüklenmesini ve uygulamanın eğitim verilerini tutan DOM storage alanının yanlışlıkla temizlenmemesini açık kabul sözleşmesine bağlamak.

## İnceleme bulguları
- `MainActivity` WebView oluşturulurken `settings.domStorageEnabled = true` ayarlı.
- Activity, `onSaveInstanceState` içinde `webView.saveState(outState)` çağırıyor; yeniden açılışta önce `restoreState(savedInstanceState)` deneniyor ve yalnızca geri yükleme başarısızsa başlangıç URL'si yükleniyor.
- `onPause` / `onResume` WebView yaşam döngüsü çağrıları mevcut.
- Normal Activity teardown yolunda WebView destroy ediliyor; WebView cache/history/form veya WebStorage genel temizleme çağrısı bulunmuyor.
- Akademi ilerlemesi (`burteks-ai:academy-progress:v1`) ve Teknik Bilgi Merkezi taslakları (`burteks-ai.knowledge.drafts.v1`) ayrı localStorage anahtarları kullanıyor.

## Değişiklik
- Android wrapper contract testine Stage 573 kontrolü eklendi: DOM storage etkinliği, restore-before-fallback sırası, save-state, pause/resume, storage temizleme çağrılarının yokluğu ve iki uygulama veri anahtarının ayrılığı doğrulanıyor.
- Kabul planına Activity recreation, süreç sonlandırma ve normal yeniden başlatma için ayrı cihaz senaryoları eklendi.
- WebView DOM storage kalıcılığının gerçek Android WebView sağlayıcısı üzerinde çalıştığı statik testten çıkarılamaz; fiziksel cihaz/emülatör kanıtı gereklidir.

## Test ve kabul durumu
- Test dosyası güncellendi; bu oturumda Node test komutu çalıştırılmadı.
- Gradle/Kotlin build, CI, WebView runtime ve fiziksel cihaz testleri çalıştırılmadı.
- Sonuç: **BEKLEMEDE**. Kod sözleşmesi kontrol kapsamına alındı; runtime doğrulaması yok.

## Gerçek cihaz kabul senaryoları
1. Akademi'de bir ders tamamlandı olarak işaretlenir ve Teknik Bilgi Merkezi'nde bir taslak oluşturulur; uygulama arka plana alınıp Activity yeniden oluşturulduğunda iki veri de korunur.
2. Aynı işlemden sonra Android geliştirici seçenekleriyle etkinlik yeniden oluşturulur; WebView ekranı/rotası geri yüklenir ve iki localStorage kaydı okunabilir kalır.
3. Uygulama normal biçimde kapatılıp tekrar açılır; eğitim verileri korunur.
4. Uygulama güncellenir (uygulama verisi korunarak); iki kayıt da yeni sürümde okunur.
5. Uygulama verisini temizleme veya uygulamayı kaldırıp yeniden kurma bu kabulün parçası değildir; bu işlemler kalıcı yerel veriyi silebilir.

## Sonraki aşama
Stage 574 — Android DOM storage davranışını test edilebilir küçük bir runtime/JVM kabul yüzeyine ayırma ve mevcut Android CI workflow'unun gerçek kanıtlarını inceleme. Test altyapısı yoksa cihaz kabul prosedürünü ayrıntılandır; çalıştırılmayan testleri PASS olarak bildirme.
