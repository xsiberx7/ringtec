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


## 2026-11-26 — Stage 578 CI yeniden inceleme ve sözleşme test düzeltmeleri

- İstenen eski depo URL'si `xsiberx7/BURTEKS-AI`, GitHub tarafından aynı repository ID `1467575707` ile kanonik `xsiberx7/RINGTEX` adresine yönlendiriliyor. İnceleme ve commit işlemleri bu kanonik depoda, aynı `stage-578-android-emulator-evidence` dalında sürdürüldü.
- Hedef run `45214666804`, commit `e3dd69b0f0f9f8600652a171d9c58e815131c9c6`, tamamlandı: Node kök testleri 12/12 PASS; Gradle JVM unit testleri 38/38 PASS; Java 17, Android SDK, Gradle 8.9 ve `testDebugUnitTest assembleDebug assembleRelease` başarılı. `connectedDebugAndroidTest` başarısız oldu; instrumentation XML `tests=0` ve `Process crashed` içeriyor. UTP logunda `ShellCommandUnresponsiveException` ve `/sdcard/Android/media/.../additional_test_output` oluşturma/temizleme izin hataları görüldü. WebView localStorage testcase'i çalışmadı; APK doğrulama adımı atlandı.
- Run 45214666804 artifact `14838784825` indirildi: dört JVM XML dosyasında 8+13+6+11=38 başarılı testcase; instrumentation XML dosyasında sıfır testcase. Eski Step Summary yalnızca toplam 38 sayısını yazıp instrumentation boşluğunu ayırt etmedi; bu rapor kabul kanıtı değildir.
- Sonraki run `45345218331` commit `e0bb115e4b5626f2856d409513bb0868cd475fd8` concurrency ile iptal edildi. JVM testleri 38/38 başarılı; emülatör testcase raporu yok; APK doğrulama adımı başarılı. İndirilen artifact `14898856394` yalnızca dört JVM XML raporu içeriyordu.
- Run `45347216150`, commit `38aea45dad811b6e66c0433526da0d343ed2e1ee`, backend Node sözleşme kümesinde 97 testten 94 PASS / 3 FAIL ile durdu. Hatalar: (1) Android wrapper sözleşme testinde fazla kaçışlanmış regex nedeniyle geçersiz regex bayrakları; (2) app-shell testinde APP_FILES regex'inin sözdizimi hatası; (3) local knowledge store testinin kullanıcıya gösterilen Türkçe hata metni yerine alttaki depolama exception metnini beklemesi.
- Minimal düzeltmeler bu dalda yapıldı: Android wrapper testindeki yeni kontroller sağlam string assertion'larına ve geçerli regex'lere dönüştürüldü (commit `2e3e8867576d5bf3c4e1a03f6744dfaf4b7aeaec`); APP_FILES manifesti başlangıç/bitiş işaretleriyle çıkarıldı, varlık yolları kontrol edildi (commit `a251727e1624b8d96b7c0a6d8bb49e350054b84a`); depolama okuma hatası testi kararlı Türkçe kullanıcı mesajını doğrulayacak şekilde düzeltildi (commit `237bc99ab0b461f3304ccf2d87c44afa1fa42942`). Uygulama çalışma zamanı veya Android WebView testi değiştirilmedi.
- Son dal ucu: `237bc99ab0b461f3304ccf2d87c44afa1fa42942`. Yeni CI run `45768565328` bu commit için oluşturuldu ancak son gözlemde `pending`, job/artifact henüz yok. Ara commit run `45768556638` iptal/başlangıç geçişinde; run `45768561695` concurrency nedeniyle iptal edildi.
- Yerel Node/Gradle/emülatör testi çalıştırılmadı. Yeni CI tamamlanana kadar sonuç **BEKLEMEDE**; WebView testcase için gerçek başarılı instrumentation JUnit kaydı olmadan Android kabulü verilmez.


## 2026-11-27 — CI yeniden inceleme, minimal test düzeltmeleri ve emülatör yolu

- Run 45214666804 (commit e3dd69b0f0f9f8600652a171d9c58e815131c9c6) artifact'i 14838784825 indirildi ve ZIP içeriği açılarak incelendi. Dört JVM XML raporu 8+13+6+11=38 testcase ve sıfır failure/error/skipped içeriyor. Instrumentation XML ise tests=0 ve Process crashed içeriyor; WebView localStorage testcase'i çalışmadı. UTP logu `/sdcard/Android/media/com.burteks.ai/additional_test_output` için rm/mkdir permission denied kayıtlarını içeriyor.
- Run 45214666804 job/step sonucu: kök Node testleri, Java 17, Android SDK, Gradle 8.9 ve `testDebugUnitTest assembleDebug assembleRelease` başarılı; `connectedDebugAndroidTest` başarısız; rapor yükleme ve eski özet adımı başarılı; APK doğrulaması skipped. Derleme sonucu APK doğrulaması sayılmadı. Eski Step Summary yalnızca JVM 38 testcase sayısını yansıttığı için emülatörün sıfır testcase durumunu kabul kanıtı olarak kullanmıyoruz.
- Run 45768565328 (commit 237bc99ab0b461f3304ccf2d87c44afa1fa42942) tamamlandı ve Node/backend sözleşme adımında durdu: kök Node 12/12 PASS; backend sözleşmeleri 219 test, 215 PASS / 4 FAIL. Dört hata aynı Android yedek dışa aktarma test dosyasındaki güncelliğini yitirmiş kontrollerdi: byte-limit kontrolünde boş içerik koşulu eksikti; test eski doğrudan stream yazımını bekliyordu; aynı davranışı doğrulayan yinelenmiş bir test artık olmayan eski `content == null` değişkenini bekliyordu; picker başlatma catch kontrolü geçici dosyanın silinmesini hesaba katmıyordu. Uygulama Kotlin kodu değiştirilmedi.
- Minimal test düzeltmeleri commit `72b97a2824cb6e31d32dcd64028f33f5e1309c43` içinde yapıldı: güncel boş/üst sınır kontrolü, staged dosyadan stream'e kopyalama ve hata yolunda temp dosya cleanup doğrulamaları eklendi; yinelenmiş eski test kaldırıldı.
- Emülatör UTP hatasına yönelik Gradle test runner argümanı commit `e778e98025b362a3cf6bace0ba4252b870784001` içinde `additionalTestOutputDir=/sdcard/Download/burteks-ai-android-test-output` olarak ayarlandı. Amaç UTP'nin shell tarafından oluşturulamayan `/sdcard/Android/media/... ` varsayılan dizinini kullanmasını önlemek. Bu çözüm henüz CI emülatör run'ında doğrulanmadı.
- Yeni run `45950964070`, kaynak commit `e778e98025b362a3cf6bace0ba4252b870784001`: Node ve Android sözleşme test adımı başarılı; Java 17 başarılı; Android SDK kurulumu gözlem anında sürüyor. Gradle, JVM testleri, debug/release build, emulator instrumentation, JUnit artifact/summary ve APK doğrulama henüz bekliyor.
- Android kabulü **BEKLEMEDE**. Yalnızca `connectedDebugAndroidTest` başarılı ve JUnit'de `WebViewDomStoragePersistenceTest.localStorageSurvivesWebViewInstanceRecreationForSameOrigin` testcase'i failure/error/skipped olmadan bulunduğunda bu özel kabul verilebilir. APK doğrulaması da ayrıca başarılı olmalıdır. Yerel Node/Gradle/emülatör testi çalıştırılmadı.
