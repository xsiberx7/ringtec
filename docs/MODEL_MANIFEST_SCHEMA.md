# BURTEKS-AI çevrimdışı model imza manifesti

Bu belge Android model içe aktarma akışının beklediği imzalı yan dosya biçimini tanımlar. Manifest, model dosyasından ayrı seçilir. SHA-256 yalnızca dosya bütünlüğünü; ECDSA imzası ise model yayıncısının kimliğini doğrular.

## İmza biçimi

- Şema: `schemaVersion = 1`
- Algoritma: `SHA256withECDSA`
- Anahtar: NIST P-256 EC private/public key çifti
- İmzalanan veri: `signedManifestPayload` alanının UTF-8 byte dizisi
- İmza kodlaması: Base64 içinde ASN.1 DER ECDSA imzası
- Android public key biçimi: X.509 SubjectPublicKeyInfo DER, Base64

Örnek payload alanları:

```json
{
  "schemaVersion": 1,
  "signerId": "burteks-model-release-v1",
  "filename": "Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm",
  "sha256": "64-karakterlik-kucuk-harf-sha256",
  "bytes": 932000000,
  "version": "1.0.0",
  "sourceUrl": "https://trusted.example/model.litertlm"
}
```

Bu nesne JSON olarak bir kez serileştirilir ve imzalanan tam metin `signedManifestPayload` içine yazılır. Alan sırası veya boşluklar sonradan değiştirilmemelidir.

## Üst seviye manifest

Üst seviye JSON aşağıdaki alanları içerir:

- `schemaVersion`
- `signatureAlgorithm`
- `publisherKeyId`
- `signedManifestPayload`
- `publisherSignatureBase64`

Ayrıca ortak JavaScript doğrulayıcısıyla aynı imzayı denetleyebilmek için payload alanları ve `signature` alanı da üst seviyede bulunur. Android uygulaması yalnızca kendi içine sabitlenmiş public key'i kullanır; manifest içindeki bir public key hiçbir zaman güvenilir kabul edilmez.

## Manifest üretimi

`scripts/create-model-manifest.mjs` model dosyasını akış halinde okuyup SHA-256 ve byte boyutunu hesaplar, payload'ı P-256 anahtarıyla imzalar ve manifesti yeni bir dosya olarak yazar. Mevcut dosyanın üzerine yazmaz.

Örnek kullanım:

```sh
export BURTEKS_MODEL_SIGNING_PRIVATE_KEY_PEM="$(cat /secure/path/model-signing-private-key.pem)"
node scripts/create-model-manifest.mjs ./Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm ./model-manifest.json burteks-model-release-v1 1.0.0 https://trusted.example/Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm
unset BURTEKS_MODEL_SIGNING_PRIVATE_KEY_PEM
```

Komut satırı örneğindeki placeholder gerçek anahtar değildir. Gerçek private key:
- Git deposuna, APK'ya veya manifest dosyasına konmaz.
- Sohbetlere, loglara veya kaynak koduna yazılmaz.
- Yetkili model yayıncısının kontrollü imzalama ortamında tutulur.
- Sadece imzalama işlemi sırasında süreç ortamına aktarılır ve işlem bitince ortamdan temizlenir.

Android derlemesine yalnızca public key aktarılır:
- `BURTEKS_MODEL_PUBLISHER_KEY_ID`
- `BURTEKS_MODEL_PUBLISHER_PUBLIC_KEY_DER_BASE64`

DER/Base64 public key, private key dosyasından aşağıdaki gibi türetilebilir; komut yalnızca public key çıktısını üretir:

```sh
openssl pkey -in /secure/path/model-signing-private-key.pem -pubout -outform DER | base64 -w0
```

Android uygulamasını imzalayan keystore ile model manifestini imzalayan P-256 key pair birbirinden tamamen ayrıdır. Birinin private key'i diğer amaçla kullanılmamalıdır.

Bu iki değer birlikte verilmelidir. Biri eksikse Gradle derlemesi durur. İkisi de yoksa uygulamanın trust gate'i kapalı kalır ve model yüklenmez. CI varsayılanında henüz yayıncı anahtarı tanımlı değildir.

## Android içe aktarma sırası

1. Kullanıcı model dosyasını seçer.
2. Uygulama 1,5 GB sınırını ve kullanıcının verdiği SHA-256 değerini kontrol eder.
3. Kullanıcı imzalı JSON manifest dosyasını seçer.
4. Uygulama şema, key ID, imza, dosya adı, byte boyutu, SHA-256, sürüm ve HTTPS kaynak adresini doğrular.
5. İmza doğrulanırsa model ve metadata yedekleme/geri alma korumalı biçimde yerleştirilir.
6. Kurulu modelin durumu her kontrolde yeniden hash ve yayıncı imzası doğrulamasından geçirilir.

Gerçek yayıncı anahtarı ve doğrulanmış model kaynağı tanımlanmadan imzalama/kurulum kabulü tamamlanmış sayılmaz. Fiziksel cihazda model inference testi ayrıca zorunludur.
