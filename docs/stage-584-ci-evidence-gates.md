# Stage 584 — Android CI kanıt kapıları

## Amaç
Stage 583 gerçek uygulama süreci yeniden başlatma testlerinin yalnızca dosya varlığı veya genel CI yeşil sonucu üzerinden PASS sayılmasını engellemek.

## Değişiklikler
- Kök `package.json` test komutu `BURTEKS-AI/backend/test/android-process-persistence.contract.test.mjs` yolunu da kapsayacak şekilde genişletildi. Böylece Stage 583 süreç kalıcılığı contract testi CI'daki `npm test` adımında gerçekten keşfedilir.
- Android workflow Node adımının adı genel Node + Android sözleşme testleri olarak güncellendi.
- `scripts/verify-android-test-reports.py` eklendi. Rapor doğrulayıcı üç ayrı klasörü zorunlu tutar: `full-suite`, `process-seed`, `process-restart-verify`.
- Seed ve verify raporlarında beklenen testcase adlarının tam bir kez bulunması gerekir. Beklenen testcase başarısız veya atlanmışsa, rapor yoksa/bozuksa veya normal suite sıfır testcase üretmişse doğrulayıcı CI adımını başarısız kılar.
- Stage 583 contract testi, npm kapsamını, workflow çağrısını ve rapor doğrulayıcısının zorunlu kontrollerini denetler.

## Kabul ölçütleri
1. `npm test` içindeki test sayımı Stage 583 contract testini içerir.
2. Node testleri başarılıdır.
3. Android debug/release derlemeleri başarılıdır.
4. Normal emülatör test grubu sıfırdan fazla testcase üretir ve failure/error içermez.
5. Seed ve süreç yeniden başlatma doğrulama raporlarında kendi beklenen testcase'leri tam bir kez görünür ve skipped/failure/error içermez.
6. APK içerik doğrulaması başarılıdır.
7. Fiziksel Android cihaz kabulü ayrı yürütülür; emülatör PASS bunun yerine geçmez.

## Kanıt durumu
Bu commit yalnızca uygulama ve statik sözleşme testlerini ekler. Stage 584 Actions run, Node test sonucu, Android derleme, üç emülatör JUnit grubu ve APK doğrulaması tamamlanmadan PASS verilmez. Fiziksel cihaz testi yapılmış sayılmaz. PR birleştirilmez ve ara APK/ZIP teslim edilmez.
