# Stage 566 — Çevrim dışı önbellek manifesti kontrat kontrolü

- `src/service-worker.js` manifestinde belirtilen kaynakların mevcut olup olmadığını kontrol eden app-shell contract testi eklendi.
- `cache.addAll(APP_FILES)` toplu kurulum işlemi bir varlık hatasında başarısız olabileceği için manifest bütünlüğü önemlidir.
- Test kodu commit edildi fakat çalıştırılmadı. Android/WebView çevrim dışı kabul testleri, güncelleme ve ilk yükleme testleri bekliyor.
- Bu aşamada runtime kodu değiştirilmedi.
