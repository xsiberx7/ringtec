# Stage 577 — CI kapsamı ve release credential koruması

## Tespit
Stage 576'nın Stage 575'teki CI ayarlarıyla tetiklenen gerçek GitHub Actions kayıtları incelendi. Birden fazla ardışık commit aynı dalda yeni workflow çalıştırdığı için `concurrency.cancel-in-progress: true` önceki çalıştırmaları iptal etti. Son Stage 576 run'ında `npm test`, Android SDK kurulumu, Gradle 8.9 kurulumu ve `testDebugUnitTest assembleDebug assembleRelease` adımları başarıyla tamamlandı. Android emulator instrumentation adımı inceleme anında henüz tamamlanmamıştı; dolayısıyla WebView DOM storage testine henüz PASS denmedi.

## Değişiklikler
- Android workflow push path filtreleri eklendi: workflow dosyası, Android kaynakları, web uygulaması kaynakları, backend testleri, package.json ve package-lock.json.
- Yalnızca dokümantasyon değişiklikleri artık tam Android CI çalıştırması başlatmaz; teknik kaynak ve test değişiklikleri tetiklemeye devam eder.
- Release keystore hazırlama adımı yalnızca main/master dallarında çalışacak şekilde sınırlandı.
- Release store password, key alias, key password ve model publisher trust değerleri yalnızca main/master için Gradle ortamına aktarılır; stage dallarında boş kalır.
- CI kontrat testine path filtreleri ve release credential guard kontrolleri eklendi.

## Doğrulama
- Stage 576 run ID: `45213670843`, commit: `734f0a4ef5ee09e9b37b44b66b67b2b4fe3d5c5f`.
- Run incelendiğinde `npm test` adımı `success` idi; Android SDK kurulumu `in_progress) idi. Tam workflow henüz tamamlanmamıştı.
- Stage 577 workflow ve kontrat testleri GitHub'dan tekrar okunarak kaynak değişiklikleri doğrulanacak.
- Bu aşama için yerel Node/Gradle komutu çalıştırılmadı. Stage 577 push CI sonucu ayrıca takip edilecek.
- Sonuç: **KISMİ** — Node test adımı Stage 576'da geçti; Android build/instrumentation henüz doğrulanmadı.

## Güvenlik
Aşama dalları release imzalama keystore içeriğini ve release credential değerlerini kullanmaz. Final imzalı dağıtım yalnızca main/master CI bağlamında hazırlanır. Stage branch build'leri imzasız release çıktısı üretebilir ve dağıtım kabulü sayılmaz.

## Sonraki aşama
Stage 578 — Stage 577 CI run'ını takip et; Node contract test ve Android SDK/Gradle/emulator adımlarını incele, rapor artifact'lerini kontrol et ve gerçek instrumentation sonucunu doğrula.
