# Stage 536 — Bakım ve laboratuvar eğitim kataloglarının Akademi entegrasyonu

## Amaç
Stage 535 kapsam tasarımını mevcut Textile Academy ders renderer'ına bağlayarak güvenli, eğitim odaklı bakım/temizlik ve laboratuvar dersleri sunmak.

## Değişiklikler
- `src/app/maintenance-lab-catalog.js`: iki doğrulanmış şema `DRAFT` eğitim kursu:
  - Tekstil makinelerinde bakım ve temizlik eğitimi (bakım türleri, güvenlik farkındalığı, temizlik etkileri, periyotların üretici dokümanına bağlılığı ve bileşen kaynak doğrulama).
  - Tekstil laboratuvarı işleyişi ve test prensipleri (laboratuvar organizasyonu, numune/koşullandırma kavramları, test aileleri, ölçüm güvenilirliği ve rapor yorumu).
- `src/app/screens.js`: katalog kurslarını Academy kurs listesine bağladı.
- `src/service-worker.js`: yeni katalog asset'i offline precache listesine eklendi.
- `BURTEKS-AI/backend/test/app-shell.contract.test.mjs`: Academy ekranında her iki ders başlığını doğrulayan sözleşme assertions eklendi.

## Güvenlik/kapsam
- Eğitim içeriği uygulamalı makine müdahalesi, tehlikeli söküm, gerçek periyot/görev listesi veya operasyon kayıtları sağlamaz.
- Gerçek makine işi üretici dokümanı, yetkili personel ve güvenli iş prosedürlerine yönlendirilir.
- Laboratuvar içeriği test prosedürü, kimyasal işlem, kabul limiti veya gerçek kayıt tutmaz.
- İki kurs da DRAFT; kaynak/uzman incelemesi olmadan REVIEWED veya PUBLISHED değildir.
- Bu katalog Rieter'a özgü model/parça verilerini henüz içermiyor; model bazlı doğrulanmış kaynak ve parça eşleştirmesi ayrı aşamadır.

## Test ve doğrulama
- Kod değişikliği ve test assertions GitHub'da kaydedildi.
- Test komutu bu turda çalıştırılmadı; sonuç BEKLEMEDE.
- Android derleme, emülatör ve fiziksel cihaz doğrulaması BEKLEMEDE.

## Sonuç
Akademi ekranına gerçek kod entegrasyonu tamamlandı; stage PASS yalnızca kod entegrasyonu açısından. Otomatik test/CI kabulü BEKLEMEDE.

## Sıradaki hedef
Stage 537: katalog sözleşmelerini gerçek CI'da çalıştırmak ve kaynak adayları için izlenebilir referans katalog yapısını genişletmek; ardından model bazlı Rieter ve üniversite envanteri içeriklerini güvenli, doğrulanabilir özetlerle hazırlamak.
