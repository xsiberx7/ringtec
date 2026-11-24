# Stage 578 — Android JUnit sonuç özeti ve emülatör kanıtı

## İncelenen önceki CI kayıtları
- Stage 576 run: `45213670843`
- Stage 577 run: `45213932678`
- Her iki run'da Node `npm test`, Android SDK/Gradle hazırlığı ve `testDebugUnitTest assembleDebug assembleRelease` adımları başarıyla tamamlandı.
- Her iki run'da `Android emülatör testleri` adımı son kontrolde hâlâ `in_progress` durumundaydı. Dolayısıyla `connectedDebugAndroidTest` ve WebView localStorage testi için henüz PASS kanıtı yok.
- Stage 577 dalında release keystore hazırlama adımının `skipped` olması, stage branch credential sınırlandırmasının çalıştığına dair gözlemdir.

## Stage 578 değişiklikleri
- CI'ye `if: always()` ile çalışan Android JUnit özet adımı eklendi.
- Özet; Gradle unit test ve Android instrumentation rapor klasörlerindeki XML dosyalarını tarar, test sayısı, failure, error, skipped ve bozuk rapor sayısını GitHub Actions Step Summary alanına yazar.
- Rapor bulunmaması açıkça belirtilir; sıfır test içeren rapor PASS olarak sunulmaz.
- Test özetinin varlığı, rapor yolları ve latest-commit concurrency politikası Node sözleşme testleriyle denetlenir.
- Concurrency `cancel-in-progress: true` bırakıldı: aynı daldaki eski kod doğrulamalarını iptal edip en güncel commit için tek geçerli doğrulama çalıştırılır; kuyrukta çok sayıda tam Android derlemesi birikmesi engellenir.

## Doğrulama durumu
- Değişiklikler GitHub dalına commit edildi.
- Yerel Node/Gradle/Kotlin/emülatör çalıştırması yapılmadı.
- Stage 578 CI run'ı son commit için takip edilmeli. Run'ın Node test, unit test, build, emulator, report upload/summary ve APK validation adımları tek tek incelenmeden kabul verilmez.
- WebView instrumentation testinin kendisi henüz gerçek emülatörde PASS olarak doğrulanmış değildir.
- Sonuç: **BEKLEMEDE**.

## Sonraki aşama
Stage 579 — Stage 578 GitHub Actions run'ını incele; JUnit özetini ve instrumentation raporunu al, WebView localStorage assertion sonucunu doğrula. Başarısızsa gerçek hata loguna göre düzelt.


## Stage 578 CI run — son gözlem
- Run ID: `45214666804`, test edilen kaynak commit: `e3dd69b0f0f9f8600652a171d9c58e815131c9c6`.
- `npm test` başarılı tamamlandı. Java 17 kurulumu da başarılı; Android SDK kurulumu gözlem anında sürüyordu. Gradle, unit test, emulator instrumentation, JUnit artifact/summary ve APK doğrulama henüz beklemedeydi.
- Sonuç hâlâ **BEKLEMEDE**; bu run tamamlanmadan Android kabulü verilmez.


## 2026-11-24 — Stage 578 run 45214666804 incelemesi ve düzeltme

- İncelenen run: 45214666804; workflow kaynak commit'i e3dd69b0f0f9f8600652a171d9c58e815131c9c6. Dalın inceleme öncesi ucu da6af227617df02012f085be107a929c3581bf19 idi.
- Node sözleşme testleri: npm test PASS, 12/12.
- Gradle JVM unit testleri: PASS, 38 testcase; 4 JUnit XML sınıf raporunda 8 + 13 + 6 + 11 test, failure/error/skipped yok.
- testDebugUnitTest assembleDebug assembleRelease: PASS. Java 17, Android SDK ve Gradle 8.9 kurulumu da başarılı.
- connectedDebugAndroidTest: FAIL. Emülatör emulator-5554 için ShellCommandUnresponsiveException kaydedildi; test başlatma çıktısı Starting 0 tests, ardından Process crashed. İlgili instrumentation JUnit XML'i tests=0 ve system-err içinde Instrumentation run failed due to Process crashed içeriyor.
- WebViewDomStoragePersistenceTest.localStorageSurvivesWebViewInstanceRecreationForSameOrigin: ÇALIŞMADI / RAPORDA YOK. Bu test için gerçek JUnit testcase kaydı yok; sıfır testcase başarı sayılmaz.
- APK içerik doğrulaması: ÇALIŞMADI; emülatör adımı başarısız olduğu için eski workflow'da bu adım skipped kaldı. Derleme başarısı APK paket içeriği doğrulaması yerine geçmez.
- Android test artifact'i 14838784825 indirildi ve incelendi. 5 XML dosyasının toplamında 38 testcase görünmesi, 4 JVM raporundaki 38 testi sayıyordu; beşinci instrumentation raporu sıfır test ve araç çökmesi içeriyordu.
- Önceki Step Summary bu ayrımı yapmadı ve 38 JVM testcase'inin sıfır hata sonucunu instrumentation hatasına rağmen genel HATA/FAILURE KAYDI YOK olarak yazdı. Bu raporlama kusuru düzeltildi.
- Düzeltme: emülatör API 34 ve daha yüksek bellek/CPU profiline geçirildi; testten sonra ADB/crash-buffer/runtime logları artifact'e alınacak. JUnit özeti JVM ve instrumentation testcase'lerini ayrı sayıyor, beklenen WebView testcase'i yoksa/başarısızsa adımı başarısız yapıyor. APK doğrulaması artık başarılı derleme sonrasında emulator adımından bağımsız çalışıyor. WebView testinde ilk örnek kapatılmadan önce WebStorage.flush() eklendi.
- Yeni CI çalışması bu committen sonra oluşacak; sonuç henüz bilinmiyor. Android kabulü BEKLEMEDE; yalnızca gerçek başarılı instrumentation job ve aynı isimli başarılı JUnit testcase kaydı kabul için yeterlidir.


## 2026-11-24 — düzeltme sonrası CI takibi

- Yeni run: 45345218331; kaynak commit e0bb115e4b5626f2856d409513bb0868cd475fd8. Run tamamlanmadı; son kontrolde Android emülatör test adımı in_progress.
- Node sözleşme testleri, Java 17, Android SDK ve Gradle 8.9 adımları başarılı; debug/release derleme adımı da başarılı tamamlandı.
- Emülatör testi, JUnit özet/rapor yükleme ve bağımsız APK doğrulaması henüz tamamlanmadı. Henüz artifact yok. Android kabulü beklemede.


## 2026-11-24 — Node sözleşme test kapsamı düzeltmesi

- CI denetiminde kök package.json içindeki npm test komutunun yalnızca tests/*.test.mjs dosyalarını çalıştırdığı, Android wrapper sözleşme testinin ise BURTEKS-AI/backend/test altında kaldığı ve bu komut tarafından kapsanmadığı belirlendi.
- Android CI Node adımı artık hem kök npm test kümesini hem de backend içindeki *.contract.test.mjs sözleşme testlerini doğrudan çalıştırıyor.
- Bu değişiklik yeni bir CI run tetiklediğinde backend Android wrapper sözleşmesi ilk kez gerçek CI'da çalışmış olacak. Önceki 12/12 sonucu yalnızca kök dosya işlemci/OCR test kümesine aittir; backend sözleşme testleri için PASS kanıtı değildir.
