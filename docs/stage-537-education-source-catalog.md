# Stage 537 — Üniversite ve üretici kaynak adayları

## Uygulama
- `src/app/education-source-catalog.js`: doğrulama çekirdeğinden geçirilen 8 eğitim kaynak adayı eklendi (Ege envanteri, Çukurova tekstil laboratuvarı ve kalite kontrol dersleri, Rieter Manual of Spinning, Rieter servis ve eğitim sayfaları).
- `src/app/screens.js`: Teknik Bilgi Merkezi'nde kaynak adayları, yayıncı, kapsam uyarısı ve bağlantı olarak görünür.
- `src/service-worker.js`: katalog asset'i precache'e eklendi ve cache adı v18'e yükseltildi.
- `BURTEKS-AI/backend/test/app-shell.contract.test.mjs`: kaynak paneli, Rieter ve Ege kaynak adayları için render assertions eklendi.

## Sınırlar
Kaynaklar aday durumundadır. Resmi tanıtım/üniversite sayfasından makineye özgü parça listesi, periyot veya prosedür çıkarımı yapılmadı. Rieter model dokümanlarının erişimi/sürümü ve üniversite envanterindeki model bilgileri ayrıca doğrulanacak. İçerikler DRAFT ve eğitim amaçlıdır.

## Test
Test assertions kodlandı fakat bu aşamada test komutu çalıştırılmadı. GitHub Actions run/status henüz teyit edilmedi; PASS iddiası yok.

## Sonuç
Kaynak kataloğu ve Teknik Bilgi Merkezi bağlantısı kod düzeyinde entegre edildi. CI ve içerik doğrulaması beklemede.

## Sonraki
Stage 538: kaynağın iddia ve makine referanslarına bağlanması için kontrollü kaynak eşleştirme/seed yapısı; model bilgileri yalnızca kamuya açık ve doğrulanabilir kaynaklarda mevcut olan özetlerle.
