## Stage 568 — Navigasyon ve modül bağlantı bütünlüğü

- Navigasyon rotaları ile screens.js renderer case'leri karşılaştırıldı; home rotası renderer default davranışıyla karşılanıyor, diğer menü rotalarının ekran karşılığı mevcut.
- main.js içindeki ekran binder çağrıları ile fonksiyon tanımları statik olarak karşılaştırıldı. Akademi ekranında artık bulunmayan bindAcademyAssessment() çağrısı tespit edildi.
- Eski assessment/quiz kapsamı daha önce kaldırıldığı için stale binder çağrısı kaldırıldı; Akademi ekranının render aşamasında gereksiz ReferenceError üretmesi önlendi.
- Yeni contract test; menü rotalarının renderer karşılığını, çağrılan binder fonksiyonlarının tanımlı olmasını ve kaldırılmış assessment binder'a geri dönüş yapılmamasını kontrol eder.
- Kod ve test GitHub main dalına kaydedildi. Test bu oturumda çalıştırılmadı; gerçek tarayıcı/Android ekran gezinmesi ve CI doğrulaması beklemede.
- Kapsam değişmedi: uygulama tekstil eğitimi, teknik referans ve teorik simülasyon platformudur; canlı fabrika operasyonu veya gerçek işletme kayıt sistemi değildir.
