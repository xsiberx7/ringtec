# Teknik içerik ve sözlük inceleme protokolü

## Amaç
Bu protokol, BURTEKS-AI içindeki eğitim amaçlı tekstil terimleri ve teknik açıklamaların kaynakla izlenebilir biçimde incelenmesini tanımlar. Sözlükteki mevcut terimler DRAFT durumundadır; bu belge onları doğrulanmış bilgiye dönüştürmez.

## REVIEWED durumuna geçiş koşulları

1. Terim tanımı, kapsamı ve kullanılan birimler güvenilir teknik kaynakla karşılaştırılır.
2. Kaynak kaydı benzersiz bir sourceId, başlık, yayıncı ve kaynak türü içermelidir. Uygunsa sürüm, yayın tarihi ve HTTP(S) bağlantısı da eklenir.
3. Her kaynak kimliği kaynak kataloğunda bulunmalıdır. Bilinmeyen kimlikler validateGlossaryCatalog tarafından reddedilir.
4. İnceleyen kişi ve inceleme tarihi açıkça kaydedilir. Tarih geçerli YYYY-AA-GG biçiminde olmalıdır.
5. Birden fazla kaynak çelişiyorsa fark açıklığa kavuşturulana kadar terim DRAFT kalır.
6. İnceleme yalnızca terimin tanımını ve eğitim kapsamını doğrular; otomatik olarak makine ayarı, üretim reçetesi veya operasyon talimatı yayımlama yetkisi vermez.

## Kaynak değerlendirme sırası

- İlgili ve güncel standartlar ile resmî test yöntemi dokümanları.
- Üretici teknik dokümanları (yalnızca ilgili ürün/model ve sürüm için).
- Alan ders kitapları ve akademik yayınlar.
- Kaynağı, tarihi veya kapsamı belirsiz ikincil web içerikleri tek başına REVIEWED kararı için yeterli değildir.

## Değişiklik kaydı

- Terim metni veya anlamı değiştiğinde kaynak ve inceleme kararı yeniden değerlendirilir.
- Kaynak sürümü veya geçerlilik durumu değişirse eski inceleme otomatik olarak güncel kabul edilmez.
- DRAFT içerik arama ekranında açıkça DRAFT gösterilir ve AI Teknik Öğretmen kanıt havuzuna girmez.
- REVIEWED terimler yalnızca bilinen kaynak kimlikleriyle birlikte yayımlanabilir.

## Kapsam dışı

BURTEKS-AI gerçek stok, sipariş, üretim, kalite, bakım veya personel operasyon kayıtlarını yönetmez. Bu inceleme protokolü yalnızca eğitim ve teknik referans içeriği içindir.
