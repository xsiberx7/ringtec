# TEXORA AI çevrimdışı model güven zinciri

## Varsayılan Android modeli

Uygulamanın varsayılan çevrimdışı modeli, LiteRT Community tarafından yayımlanan Qwen3-1.7B INT4 LiteRT-LM artifact'idir:

- Dosya: `Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm`
- Boyut: 977,184,032 byte
- SHA-256: `2eeffef7b51bc3e1225ea69fe7aa5f417397934b56a5b6c20cc068d6fd2c918b`
- Sabit upstream revision: `d9b8a9126e5ac18591306eacd4311ba43b92421e`
- Kaynak: https://huggingface.co/litert-community/Qwen3-1.7B/resolve/d9b8a9126e5ac18591306eacd4311ba43b92421e/Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm
- Lisans: Apache-2.0 (model kartında belirtilmiştir).

Bu sürümde uygulama, dosya seçildikten sonra boyutu ve SHA-256 özetini kendi Android koduna sabitlenmiş değerlerle karşılaştırır. Aynı doğrulama model yüklenirken ve kurulu model durumu okunurken yeniden yapılır. Kullanıcının seçtiği manifestteki hash, kaynak veya public key güven kaynağı olarak kabul edilmez.

Bu yöntem, upstream model yayıncısının dosyayı ECDSA ile imzaladığı anlamına gelmez. Güven, uygulama sürümüne sabitlenmiş dosya özeti ve immutable upstream revision üzerinden kurulur. Dosya bu değerlerle eşleşmezse kurulum ve inference reddedilir.

## İsteğe bağlı yayıncı imzası biçimi

Uygulamada ayrıca ECDSA P-256 / SHA256withECDSA imzalı yan manifestleri doğrulayabilen ayrı bir yol korunur. Bu yol için Android uygulamasına yalnızca public key aktarılır; private key hiçbir zaman uygulamaya, APK'ya veya Git deposuna konmaz.

Manifest şeması:
- `schemaVersion = 1`
- `signatureAlgorithm = SHA256withECDSA`
- `publisherKeyId`
- `signedManifestPayload`
- `publisherSignatureBase64`

Bu imza yolu varsayılan Qwen3 artifact pininin yerine geçmez; yalnızca açıkça yapılandırılmış yayıncı anahtarı bulunan özel dağıtımlar içindir.

## Android içe aktarma sırası

1. Kullanıcı tam olarak yukarıdaki model dosyasını seçer.
2. Uygulama dosyayı geçici alana akış halinde kopyalar ve SHA-256 hesaplar.
3. Dosya adı, byte sayısı ve hash sürüme gömülü pinle eşleşmezse dosya silinir ve kurulum durur.
4. Eşleşme varsa uygulama doğrulama metadata'sını kendisi üretir.
5. Model ve metadata yedekleme/geri alma korumalı biçimde atomik olarak yerleştirilir.
6. Model yüklenirken dosyanın SHA-256 özeti tekrar hesaplanır; eşleşme yoksa LiteRT-LM motoru başlatılmaz.

Modelin kurulması, belirli bir telefonda çalıştığını kanıtlamaz. Android derlemesi, emülatör testi ve fiziksel cihazda gerçek inference testi ayrı kabul ölçütleridir.
