# BURTEKS-AI

## Proje sürümü
Stage 280
v0.2.80-dev

## Proje amacı
Tekstil eğitimi, teknik bilgi, hesaplama/simülasyon ve yapay zekâ teknik öğretmeni.

## Ana modüller
- Formula Engine
- Textile Academy
- Teknik Bilgi Merkezi
- Makine Teknik Referansları
- Yetkinlik ve Eğitim Sistemi
- Yapay Zekâ Teknik Öğretmeni

## Güvenlik ve kapsam
- Canlı fabrika operasyonu yönetimi yoktur.
- Gerçek stok, sipariş, üretim, kalite veya bakım kaydı/operasyonu yoktur.
- Makine kontrol komutları yoktur.
- Teknik bilgiler doğrulanmadan üretim talimatı olarak sunulmaz.

## Stage 280
- CI derleme hatasının nedeni tespit edildi: Nest backend içinde tsconfig.json ve kaynak bootstrap/module dosyaları bulunmuyordu.
- TypeScript yapılandırması, Nest CLI yapılandırması ve minimal AppModule/main bootstrap eklendi.
- Backend temel kontrat testleri eklendi.
- GitHub Actions'ın yeni commitlerle çalışması bekleniyor; sonuç henüz doğrulanmadı.

## Teslim hedefi
Kararlı, test edilebilir ve kurulabilir Android uygulaması. Ara APK/ZIP/dosya teslimi yapılmaz.
