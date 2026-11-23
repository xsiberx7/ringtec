# BURTEKS-AI — Kalıcı Proje Durum / İş Akışı

Bu dosya proje geliştirme sırasında bağlam kaybını azaltan çalışma sözleşmesi ve güncel ilerleme kaydıdır. Her aşamada güncellenir; `docs/PROJE_DURUMU.md` teknik aşama geçmişinin ana kaynağıdır.

## Değişmez proje kapsamı
- Amaç: tekstil eğitimi, teknik referans, teorik hesaplama/simülasyon ve AI teknik öğretmeni.
- Gerçek fabrika stok/sipariş/üretim/kalite/bakım/personel operasyon kayıtları, canlı fabrika bağlantısı ve makine kontrolü oluşturulmaz.
- Teknik bilgi kaynakları izlenebilir olmalı; doğrulanmamış içerik doğrulanmış olarak sunulmamalıdır.
- Nihai, kararlı ve kurulabilir Android sürümü hedeflenir.
- Kullanıcı açıkça istemedikçe nihai sürüm tamamlanana kadar ara ZIP/APK/indirilebilir paket teslim edilmez.

## Son bilinen durum
- Proje deposu: `xsiberx7/BURTEKS-AI`, ana dal: `main`.
- Son durum belgesinde: Stage 522 — Akademi ilerleme verisi nesne bütünlüğü.
- Sürüm: `v0.3.72-dev`; Android versionCode `66`.
- Stage 522: prototip taşıyan ilerleme nesneleri reddedilir; JSON/plain nesneler kabul edilir; regresyon testi eklendi.
- CI ve cihaz doğrulaması, durum belgesinde ayrıca doğrulanmadığı sürece tamamlandı kabul edilmez.
- Stage 522 sonrası yeni geliştirme: Stage 523 (bu iş akışı ve kalıcı durum kaydı altyapısı).

## İlerleme tablosu
- [x] Proje kapsamı, güvenlik sınırları ve ara paket teslim etmeme kuralı sabitlendi.
- [x] `docs/PROJE_DURUMU.md` ana teknik aşama geçmişi olarak belirlendi.
- [x] Bölümlü geliştirme, kontrol ve doğrulama iş akışı tanımlandı.
- [ ] Stage 523 — Kalıcı durum dosyası ve iş akışı yönergesi CI ile doğrulansın.
- [ ] Sonraki teknik aşamalar — mevcut ana durum dosyası, CI ve gerçek test kanıtına göre seçilsin.
- [ ] Nihai kabul: CI/testler, Android cihaz kabulü, teknik içerik incelemesi, imzalama ve paketleme.

## Her aşama için çalışma protokolü
1. **Ön kontrol:** `docs/PROJECT_STATE.md`, `docs/PROJE_DURUMU.md`, README, ilgili kaynak, test ve son CI sonuçlarını incele. Mevcut branch/commit ve dosya yapısını doğrula; eski aşamalara geri dönme.
2. **Tek aşama/tek amaç:** Bir aşamada tek bir küçük, mantıksal ve tamamlanabilir değişiklik grubu uygula. Gerekirse değişiklikleri alt parçalara ayır.
3. **Gerçek değişiklik:** Planı değil, erişilebilen çalışma alanında gerçek dosya değişikliklerini uygula. Erişim veya yazma yetkisi yoksa bunu açıkça bildir; yapılmış gibi davranma.
4. **Kontrol:** İlgili birim/sözleşme/entegrasyon testlerini, statik kontrolleri ve mümkünse derlemeyi çalıştır. Testleri çalıştırmadıysan PASS deme. CI sonucu bekleniyorsa bekliyor olarak işaretle.
5. **Kendi kendine inceleme:** Değişiklikleri diff üzerinden kontrol et; kapsam dışı operasyonel özellik, güvenlik açığı, kırık import, sürüm uyumsuzluğu, test eksikliği ve gerileme risklerini gözden geçir. Bulduğun hataları aşama tamamlanmadan düzelt.
6. **Durum kaydı:** Her aşama sonunda bu dosyadaki tabloyu ve `docs/PROJE_DURUMU.md` özetini güncelle; stage, sürüm, Android versionCode (gerekiyorsa), değişen dosyalar, testler ve test sonucu/CI durumu yaz.
7. **Bir sonraki aşama:** Doğrulanmış durum üzerinden bir sonraki en değerli küçük aşamayı seç. Bir mesaj/turn içinde mümkün olduğu kadar ilerle, ancak sohbet kesilirse otomatik arka plan çalışması veya tamamlanmışlık iddiasında bulunma.
8. **Teslim:** Ara dosya, ZIP veya APK paylaşma. Yalnızca final kabul tamamlandığında final paketini hazırla ve teslim et.

## Aşama raporu şablonu
- **Stage / sürüm:**
- **Amaç:**
- **Değişiklikler ve dosyalar:**
- **Testler/inceleme:**
- **Sonuç:** PASS / FAIL / BEKLEMEDE (kanıtla)
- **Bilinen riskler/engeller:**
- **Durum tablosu güncellemesi:**
- **Sonraki aşama:**

## Bağlam yenileme
Yeni sohbet veya kesintiden sonra önce bu dosyayı ve `docs/PROJE_DURUMU.md` dosyasının en üst özetini oku. Eski konuşma mesajlarından tahmin yürütme; git dosyaları ve test/CI kanıtını önceliklendir.