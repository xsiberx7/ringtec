# Stage 570 — Yerel depolama kotası ve yazma hatası dayanıklılığı

## Amaç
Telefon/WebView yerel depolama kotası dolduğunda veya yazma/silme erişimi başarısız olduğunda uygulamanın başarı izlenimi vermemesini ve önceki kaydı korumasını sağlamak.

## Değişiklikler
- Akademi ilerleme deposunda ders ilerlemesi yazımı ve yedek geri yükleme yazımı kontrollü hata mesajıyla sarıldı.
- Akademi ilerlemesi temizleme işlemi başarısız olursa önceki kayıt korunur ve hata açıkça bildirilir.
- Teknik Bilgi Merkezi taslak deposunda normal kayıt yazımı ve ilk kurulum varsayılan verilerinin yazımı kontrollü hata mesajıyla sarıldı.
- Depolama kotası/yazma hatası senaryoları için iki depoda da regresyon testleri eklendi.
- Hata mesajları özgün depolama hata metnini içerir; testler storage quota exceeded senaryosunu doğrular.

## Değişen dosyalar
- src/core/academy-progress.mjs
- src/core/academy-progress.test.mjs
- src/app/local-knowledge-store.js
- BURTEKS-AI/backend/test/local-knowledge-store.contract.test.mjs
- docs/stage-570-storage-quota-resilience.md
- docs/PROJECT_STATE.md
- docs/PROJE_DURUMU.md

## Test ve doğrulama
- Akademi ilerlemesi için kota hatasında önceki ham kaydın korunması testi eklendi.
- Teknik bilgi taslakları için kota hatasında önceki snapshot'ın korunması testi eklendi.
- Test kodu GitHub'a kaydedildi; bu oturumda testler çalıştırılmadı.
- CI, Android derlemesi, WebView ve fiziksel cihaz depolama testleri beklemede.

## Bilinen sınırlar
- Web Storage API yazma işleminin başarısızlığı hata olarak raporlanır; bu kod cihazdaki kullanılabilir alanı artırmaz.
- Tarayıcı/WebView davranışı ve depolama kotası cihaz/işletim sistemi koşullarına bağlıdır.
- Başarısız yazma durumunda başarı durumu döndürülmez; önceki kayıtla devam edilir.

## Sonraki aşama
Stage 571: Akademi ve Teknik Bilgi Merkezi ekranlarındaki depolama hatalarının kullanıcı arayüzüne güvenli ve anlaşılır biçimde aktarılması; event handler hata sınırları ve tekrar deneme davranışı.
