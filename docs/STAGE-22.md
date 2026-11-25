# Stage 22 — Elastan / Lycra bobin ve depo verim hesapları

## Amaç
Mevcut elastan kütlesinden, seçilen nihai iplik numarası ve doğrulanmış elastan çekim oranıyla teorik olarak kaç kilogram özlü iplik elde edilebileceğini hesaplamak.

## Hesaplama akışı
1. Elastan filament numarasını tex'e çevir: denye / 9, dtex / 10, tex doğrudan.
2. Efektif final elastan inceliğini hesapla: beslenen elastan tex / çekim oranı.
3. Nihai iplik numarasını tex'e çevir: mevcut ortak count tanımları.
4. Nihai elastan yüzdesini hesapla: final elastan tex / toplam nihai iplik tex × 100.
5. Kullanılabilir elastan kütlesini hesapla: mevcut net kütle × (1 − kayıp yüzdesi / 100).
6. Teorik nihai iplik kütlesi: kullanılabilir elastan kg / elastan kütle oranı.
7. Kılıf lifi kütlesi: nihai iplik kg − kullanılabilir elastan kg.

## Bobin ekranı
- Dolu elastan bobini gramı
- Boş bobin darası gramı
- Bobin adedi
- Net elastan gramı = (dolu − dara) × bobin adedi
- Sonuç kilogram cinsinden teorik nihai iplik

## Depo ekranı
- Toplam kullanılabilir elastan stoku kg
- Sonuç kilogram cinsinden teorik nihai iplik
- Bu ekran yalnızca kullanıcı tarafından girilen senaryoyu hesaplar; stok kaydı tutmaz.

## Kullanıcı tarafından değiştirilebilen girişler
- Elastan numarası ve denye/dtex/tex birimi.
- Nihai iplik numarası ve Ne/Nm/tex/dtex sistemi.
- Çekim oranı doğrudan girilebilir veya ring çıkış hızı ile elastan besleme hızından hesaplanabilir.
- Bobin brüt ağırlığı, boş bobin darası, bobin adedi veya depo net elastan kg.
- Elastan kayıp senaryosu yüzdesi.
- Ekran sabit makine modeli, iğ sayısı, hız veya ürün reçetesi varsaymaz; hesap için gerekli değerler kullanıcı tarafından girilir.

## Doğruluk ve sınırlar
- İki ekran da aynı canonical Rieter RING engine tanımlarını kullanır.
- Çekim oranı kullanıcı tarafından girilir; doğrulanmamış varsayılan veya Rieter model sabiti yoktur.
- Yüzde kayıp, mevcut elastan kütlesinden düşülen bir senaryodur; proses verimi garantisi değildir.
- Sonuç teorik kütle dengesidir. Kopuş, temizlik, ekleme, makine duruşu ve ölçülmemiş proses kayıpları ayrıca değerlendirilmelidir.
- Gerçek Rieter RING modelinin özlü iplik donanımı ve elastan besleme konfigürasyonu doğrulanmadan üretim ayarı önerilmez.
- Enerji/elektrik hesapları kapsam dışıdır.

## Test kapsamı
- Denye/dtex/tex dönüşümü
- Bobin dara ve çoklu bobin hesabı
- Depo kilogramı ve Türkçe ondalık virgül
- Elastan kayıp senaryosu
- Geçersiz çekim, kütle ve yüzde girişleri
- Canonical engine entegrasyonu ve mevcut hesapların korunması
