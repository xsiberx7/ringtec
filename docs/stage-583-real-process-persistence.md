# Stage 583 — Gerçek Android süreç yeniden başlatma kalıcılığı

## Amaç
Stage 582'nin aynı süreçte WebView örneği değiştirme testi, Android uygulama sürecinin öldürülüp yeniden başlatılmasını kanıtlamıyordu. Stage 583 bu boşluğu CI dış orchestration ile kapatmayı hedefler.

## Gerçek uygulama verisi
- Test, MainActivity tarafından yüklenen gerçek uygulama origin'ini https://appassets.androidplatform.net olarak doğrular.
- Seed instrumentation metodu gerçek Akademi ekranında LESSON-FORMULA-01 dersini tamamlar.
- Aynı metot gerçek Teknik Bilgi Merkezi formuyla SRC-PROC-583 kaynak taslağını kaydeder; ardından WebStorage.getInstance().flush() çağrısı force-stop öncesi DOM storage yazımlarını diske aktarır.
- Test verisi yalnızca CI emülatöründeki uygulama sandbox'ına yazılır; gerçek fabrika/operasyon verisi değildir.

## Süreç orchestration sırası
1. Normal Android instrumentation paketi çalışır; @ProcessRestartScenario ile işaretli iki özel metot notAnnotation filtresiyle hariç tutulur.
2. Ayrı Gradle instrumentation çağrısı yalnızca seedRealAppLearningAndKnowledgeDataBeforeProcessStop metodunu çalıştırır.
3. Seed çağrısı tamamlandıktan sonra runner dışından adb shell am force-stop com.burteks.ai yürütülür.
4. adb shell am start -W -n com.burteks.ai/.MainActivity ile gerçek launcher Activity soğuk başlatılır.
5. Yeni Gradle instrumentation çağrısı yalnızca academyProgressAndKnowledgeDraftSurviveActualAppProcessRestart metodunu çalıştırır.
6. Üç çağrının JUnit XML raporları android/app/build/reports/process-persistence/{full-suite,process-seed,process-restart-verify} altına kopyalanır ve mevcut artifact adımıyla saklanır.

## Test kapsamı ve sınırlar
- İkinci çağrı gerçek origin'i, Akademi düğmesinin aria-pressed=true durumunu ve kaynak listesindeki SRC-PROC-583 kaydını doğrular.
- Normal instrumentation paketi, seed/verify özel testleri hariç tutularak bağımsız test kapsamını korur.
- Bu yöntem CI emülatöründe Android uygulama hedef sürecini force-stop edip yeniden başlatmayı sınar. Fiziksel cihaz davranışı, uygulama güncellemesi sonrası kalıcılık, uygulama verisini silme/kaldırıp yeniden kurma senaryoları ayrıca değerlendirilir.
- Test kodunun veya Node contract testinin bulunması runtime PASS değildir. npm test, Kotlin/Gradle derlemesi, üç instrumentation çağrısı, ilgili JUnit testcase raporları ve APK içerik doğrulaması başarılı olmadan Stage 583 kabul edilmez.

## Mevcut kabul durumu
BEKLEMEDE. Branch değişiklikleri eklendi; Stage 583 Actions run henüz doğrulanmadı. Stage 582 run 45223092730 son kontrolde emülatör adımında sürüyordu. PR birleştirilmedi; ara APK/ZIP teslim edilmez.
