# Stage 567 — Uygulama ekranı hata dayanıklılığı

- Ana render/route akışı try/catch sınırına alındı; ekran üretimi veya bağlayıcı işlemler hata verirse kullanıcıya teknik ayrıntı sızdırmayan hata paneli gösteriliyor.
- Panel ana sayfaya dönüş ve ekranı tekrar deneme eylemleri sunuyor; hatalı ekranın tekrar render edilmesi mümkün.
- Eksik uygulama-shell DOM hedefleri için erken koruma eklendi. Sohbet ekranı dışına geçiş sırasında cleanup hataları da kontrol edildi.
- Render hata fallback'i ve shell guard için statik contract test eklendi; test bu oturumda çalıştırılmadı.
- Service Worker cache v42 oldu.
- Gerçek tarayıcı/Android WebView testleri, Node test çalıştırması ve Android derlemesi henüz yapılmadı. Hata panelinin cihazda çalıştığı doğrulanmış değildir.
