# Stage 25 — Makine öncesi hedef üretim ve takım planlama

## Amaç
Rieter RING makinesi çalıştırılmadan önce, kullanıcı tarafından girilen makine ve iplik parametreleriyle hedef net kilogram için gereken tam takım sayısını ve tahmini üretim süresini hesaplamak.

## Girdiler
- Makine modeli/konfigürasyonu (isteğe bağlı açıklama alanı; teknik limit türetmez).
- Makinenin toplam iğ sayısı ve aktif iğ sayısı.
- İğ devri (RPM) ve büküm (TPM).
- İplik numarası ve birimi (Ne, Nm, tex, dtex); tex dönüşümü mevcut canonical engine count tanımından alınır.
- Bir tam kopsun net iplik ağırlığı (gram).
- Hedef net üretim ve varsa mevcut net üretim (kg).
- Çalışma verimi senaryosu (%) ve ayrı fire/kayıp senaryosu (%).

## Formüller
1. Çıkış hızı (m/dak) = iğ devri (RPM) / büküm (TPM).
2. Teorik üretim (kg/saat) = iplik tex × çıkış hızı × aktif iğ × 60 / 1.000.000.
3. Senaryo brüt üretim = teorik üretim × verim yüzdesi.
4. Net satılabilir üretim = senaryo brüt üretim × (1 − fire yüzdesi / 100).
5. Bir takımın brüt kops kütlesi = aktif iğ × tam kops net gramı / 1000.
6. Bir takımın net üretimi = aktif iğ × tam kops net gramı / 1000. Kops gramı zaten net paket ağırlığı olduğundan fire burada ikinci kez düşülmez.
7. Fire sonrası net üretim hızı = senaryo brüt üretim × (1 − fire yüzdesi / 100).\n8. Kalan hedef = max(0, hedef net kg − mevcut net kg).
9. Gerekli takım = kalan hedef / takım net kütlesinin yukarı yuvarlanmış tam sayısı.
10. Tahmini süre (dakika) = kalan net hedef / net satılabilir kg/saat × 60.

## Varsayımlar ve doğruluk sınırları
- Bir takım, her aktif iğde bir tam kops oluşmasıdır; eşit net kops ağırlığı varsayılır.
- RPM/TPM bağıntısı sürekli ring çıkış hızını teorik olarak verir; iplik prosesi ve model konfigürasyonu için doğrulanmalıdır.
- Verim, duruş/çalışma kayıpları için kullanıcı senaryosudur. Fire ise ayrıca satılabilir kütleyi azaltır. Aynı kayıp iki alanda tekrar hesaba katılmamalıdır.
- Sonuç ölçülmüş gerçek üretim, garanti veya makine ayar önerisi değildir.
- Makineye özgü hız sınırı, iğ sayısı veya konfigürasyon otomatik tahmin edilmez. Girdiler kullanıcı tarafından doğrulanır.
- Enerji/elektrik hesabı içermez.

## Testler
- Çıkış hızı, teorik kg/saat, verim/fire etkisi, takım sayısı ve süre.
- Mevcut üretimin hedefi karşıladığı durumda sıfır takım/süre.
- Aktif iğ sayısının toplam iğ sayısını aşması ve geçersiz senaryo değerleri.
- Canonical Rieter RING engine kaydı.
