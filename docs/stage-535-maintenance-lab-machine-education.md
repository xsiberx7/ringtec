# Stage 535 — Bakım, temizlik, laboratuvar ve makine teknik eğitim kapsamı

## Amaç ve sınır
BURTEKS-AI Textile Academy ve Teknik Bilgi Merkezi içinde kategorik bir eğitim kapsamı tanımlamak: makine temizliği, bakım türleri, periyodik bakım kavramları, bakım güvenliği, laboratuvar işleyişi ve test cihazları. Bunlar eğitim/referans/simülasyon olarak sunulur; gerçek iş emri, personel, üretim, stok, bakım kayıtları veya makineye müdahale talimatları değildir.

## Eğitim kategori ağacı
1. **Bakım temelleri:** bakımın amacı; güvenilirlik, arıza/ aşınma kavramları; önleyici, kestirimci (kavramsal), düzeltici, planlı ve durum bazlı bakım ayrımı.
2. **Makine temizliği:** lif/toz birikiminin süreç, kalite, hava akışı ve güvenlik üzerindeki genel etkileri; temizliğin makineye göre değiştiği; üretici dokümanı, yerel güvenlik prosedürü ve enerji izolasyonu/ yetkili personel gerekliliği. Ayrıntılı tehlikeli söküm/işletme adımları yerine güvenli eğitim, görsel tanıma, sınav ve simülasyon.
3. **Periyodik bakım eğitimi:** bakım periyotlarının üretici ve çalışma koşullarına bağlı olduğu; günlük/haftalık/aylık/uzun dönem kategorilerinin örnek şablon olarak açıklanması, kesin aralık veya kontrol talimatının yalnızca modelin doğrulanmış üretici dokümanı ile gösterilmesi.
4. **Makine grupları:** balya açma/blowroom, harmanlama, card, draw frame, combing, roving, ring/compact, rotor, winding, twisting; ayrıca dokuma, örme, boya-terbiye ve konfeksiyon makine grupları.
5. **Laboratuvar işletimi (eğitim):** laboratuvar düzeni, numune kabul/etiketleme (yalnızca örnek senaryo), kondisyonlama atmosferi, cihaz prensibi, ölçüm belirsizliği, kalibrasyon kavramı, standart ve rapor yorumlama, güvenli davranış, teorik örnek raporlar. Gerçek kullanıcı/numune/işletme verisi kaydedilmez.
6. **Test aileleri:** lif (uzunluk, incelik, mukavemet, yabancı madde); iplik (numara, mukavemet, büküm, düzgünsüzlük, tüylülük); kumaş (gramaj, en, kalınlık, çekme, yırtılma, pilling, hava geçirgenliği, renk haslığı ve ilgili test prensipleri). Test yöntemleri standardın tam metni yerine açıklama ve kaynak bağlantısı olarak sunulur.

## Makine teknik bilgi kartı (model bazlı)
Her makine bilgi kartı, yalnızca doğrulanabilir model verisiyle doldurulacak:
- Üretici, makine ailesi, model, üretim dönemi (kaynak varsa), proses/teknolojik görev
- Genel çalışma prensibi ve süreç akışı
- Makine ana bölümleri ve **parça isimleri** (kategorik; ör. besleme, açma/temizleme, taşıma, çekim, ölçüm/kontrol, tahrik, koruma, çıkış)
- Bölüm/parça işlev açıklaması, terim sözlüğü ve mümkünse açık erişimli üretici görseli/şeması
- Temizlik ve bakım konuları: model için doğrulanmış kaynak varsa kaynak özeti; aksi halde 'model-specific information not verified' uyarısı
- Bakım/temizlik güvenlik başlıkları, yetkili müdahale ve enerji izolasyonu uyarıları
- İlgili dersler, quiz, simülasyon, arıza belirtisi–olası neden (yalnızca eğitim düzeyinde)
- Kaynak, yayın tarihi/sürüm, URL, sayfa/ bölüm, inceleme durumu, kaynak kullanım izinleri

**İlişkilendirme:** makine kartı ↔ makine bölümü/parça terimi ↔ eğitim dersi ↔ teknik iddia ↔ kaynak. Parça adları genel katalogdan otomatik biçimde yanlış modele bağlanmaz; model bazında doğrulama gerekir.

## Veri kaynağı ve kalite kuralları
- Üniversite tekstil mühendisliği program/katalog/laboratuvar sayfaları: ders kapsamı, laboratuvar grupları, test aileleri ve makine envanteri için açık kaynak adayları.
- Rieter resmi web sitesi, resmi eğitim/teknoloji sayfaları ve erişilebilir resmi broşürler: yalnızca ilgili Rieter makine ailesi, eğitim temaları, makine bileşenleri ve bakım paketi kapsamı için. Kısıtlı/telifli manual içerikleri kopyalanmaz; bağlantı, kısa özgün özet ve kaynak metadatası kullanılır.
- Başka üreticilerde de model/marka dokümanı esas alınır; Rieter kaynakları diğer markalara genellenmez.
- Her bilgi UNVERIFIED, REVIEWED veya REJECTED statüsünde; REVIEWED statüsü kaynak ve uzman incelemesi olmadan verilmez. Çelişen kaynaklar görünür şekilde işaretlenir.
- Kaynak erişimi/izinleri otomatik scraping veya kapalı veri tabanı erişimi varsaymaz; yalnızca kamuya açık ve kullanım koşullarına uygun veriler.

## İlk kaynak adayları
- Ege Üniversitesi Textile Engineering / TEKAUM makine ve eğitim tesisleri envanteri: https://textile.ege.edu.tr/eng-3417/training_facilities_and_machinery_inventory.html
- DKTE Textile Laboratories / Spinning Maintenance Laboratory: https://www.dkte.ac.in/under- graduate/textile-department/b-tech-textile-technology/b-tech-textile-technology-laboratory (URL kaynağın sayfasından doğrulanarak normalize edilecek)
- Çukurova Üniversitesi Textile Engineering course catalog – textile quality: https://ebs.cu.edu.tr/En/Course/Information/669367
- Çukurova Üniversitesi Textile Laboratory I: https://ebs.cu.edu.tr/En/Course/Information/680164
- Rieter Manual of Spinning resmi tanıtım sayfası: https://www.rieter.com/services/expertise/the-rieter-manual-of-spinning
- Rieter Textile Technology Services: https://www.rieter.com/services/after-sales/textile-technology-services
- Rieter preventive repair services: https://www.rieter.com/services/after-sales/repair-services/preventive-services
- Rieter customer training brochure: https://www.rieter.com/fileadmin/user_upload/services/documents/after-sales/technology-education/rieter-customer-training-brochure-en.pdf

## Stage 535 inceleme
- Kaynaklardan bakım/temizlik, laboratuvar ve makine gruplarının eğitim kapsamına uygunluğu doğrulandı.
- Bu commit yalnızca kapsam ve veri şeması tasarım dokümanıdır; uygulama ekranlarına veya katalog veri tabanına henüz bağlanmadı.
- Test/CI: bu doküman için otomatik uygulama testi yok; uygulama entegrasyonu sonraki aşamalarda.
- Sonuç: kapsam tasarımı PASS; ürün entegrasyonu BEKLEMEDE.

## Sıradaki aşama
Stage 536: teknik bilgi kartı ve Academy kategori kataloğu için veri şeması/seed taslağını mevcut çekirdeğe bağlamadan önce kod yapısını ve test sözleşmelerini incele; ardından küçük, testli entegrasyon.
