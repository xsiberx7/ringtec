# Stage 544 — Akademi öğretim modelinin kod katmanı denetim planı

## Amaç
Stage 543'te belirlenen sınav/quiz içermeyen soru-cevap pedagojisini yalnızca görünümde değil, Academy katalogları, çekirdek şemalar, render ve test sözleşmelerinde tutarlı hale getirmek.

## Denetim sınırları
- Akademi dersleri: açıklama, soru-cevap, örnek ve isteğe bağlı ipucu.
- Ders ilerleme takibi korunur; tamamlanma işareti bir sınav/puanlama mekanizması değildir.
- Teknik Öğretmen soru-cevap aracı Academy ders sisteminden ayrı kalır.
- Eski değerlendirme veri şeması, fonksiyonları veya içerikleri kaldırılmadan önce bağımlılık taraması ve geriye uyumluluk değerlendirmesi yapılır.
- Canlı fabrika operasyonları, stok/sipariş/üretim kayıtları ve makine kontrolü proje kapsamı dışındadır.

## Bu aşamadaki çalışma
- Güncel kaynak sürümü ve Stage 543 ekran sözleşmesi incelendi.
- Akademi core dosyalarında assessment/quiz terimlerinin ve dışa açık API'lerin kaldığı tespit edildi; bunların otomatik ve geniş çaplı silinmesi yerine kontrollü bağımlılık denetimi yapılacak.
- Android smoke test mevcut ilerleme etkileşimi ve sınav UI'sinin yokluğunu denetliyor.
- Bu aşama denetim planı ve kapsam kaydıdır; test/CI/Android kabul sonucu üretmez.

## Sonraki teknik adım
Academy core API, type declarations, catalog renderer, styles ve testlerdeki eski değerlendirme referanslarını sınıflandırmak; ekran dışı kullanılmayan kodun kaldırılması için güvenli, küçük diff ve regresyon testleri hazırlamak.
