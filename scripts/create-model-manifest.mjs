import { createHash, createPrivateKey, sign } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const MAX_MODEL_BYTES = 1_500_000_000;
const SAFE_FILENAME = /^[A-Za-z0-9._-]{1,120}$/;
const SAFE_KEY_ID = /^[A-Za-z0-9._-]{1,80}$/;

/**
 * Creates the Android sidecar manifest expected by OfflineAiModelTrustGate.
 * The private key is supplied at runtime and is never written to the output.
 */
export async function createSignedAndroidModelManifest({
  modelPath,
  privateKeyPem,
  publisherKeyId,
  version,
  sourceUrl
}) {
  if (typeof modelPath !== 'string' || !modelPath.trim()) {
    throw new TypeError('Model dosya yolu gerekli.');
  }
  if (typeof privateKeyPem !== 'string' || !privateKeyPem.trim()) {
    throw new TypeError('Model imzalama private key değeri gerekli.');
  }
  if (typeof publisherKeyId !== 'string' || !SAFE_KEY_ID.test(publisherKeyId)) {
    throw new TypeError('Yayıncı key ID biçimi geçersiz.');
  }
  if (typeof version !== 'string' || !version.trim() || version.length > 80) {
    throw new TypeError('Model sürümü eksik veya geçersiz.');
  }

  const parsedSource = new URL(sourceUrl);
  if (parsedSource.protocol !== 'https:' || parsedSource.username || parsedSource.password) {
    throw new TypeError('Model kaynağı HTTPS olmalı ve kullanıcı bilgisi içermemeli.');
  }

  const filename = basename(modelPath);
  if (!SAFE_FILENAME.test(filename)) throw new TypeError('Model dosya adı güvenli değil.');
  const fileInfo = await stat(modelPath);
  if (!fileInfo.isFile() || fileInfo.size <= 0 || fileInfo.size > MAX_MODEL_BYTES) {
    throw new RangeError('Model dosyası boş veya 1,5 GB sınırının dışında.');
  }

  const privateKey = createPrivateKey(privateKeyPem);
  if (privateKey.asymmetricKeyType !== 'ec' ||
      privateKey.asymmetricKeyDetails?.namedCurve !== 'prime256v1') {
    throw new TypeError('Model imzalama anahtarı NIST P-256 EC olmalıdır.');
  }

  const digest = createHash('sha256');
  for await (const chunk of createReadStream(modelPath)) digest.update(chunk);
  const signedPayload = {
    schemaVersion: 1,
    signerId: publisherKeyId,
    filename,
    sha256: digest.digest('hex'),
    bytes: fileInfo.size,
    version,
    sourceUrl: parsedSource.href
  };
  const signedPayloadText = JSON.stringify(signedPayload);
  const signature = sign('sha256', Buffer.from(signedPayloadText, 'utf8'), {
    key: privateKey,
    dsaEncoding: 'der'
  }).toString('base64');

  return Object.freeze({
    schemaVersion: 1,
    signerId: publisherKeyId,
    filename,
    sha256: signedPayload.sha256,
    bytes: signedPayload.bytes,
    version,
    sourceUrl: parsedSource.href,
    signature,
    signatureAlgorithm: 'SHA256withECDSA',
    publisherKeyId,
    signedManifestPayload: signedPayloadText,
    publisherSignatureBase64: signature
  });
}

async function runCli() {
  const [modelPath, outputPath, publisherKeyId, version, sourceUrl] = process.argv.slice(2);
  const privateKeyPem = process.env.BURTEKS_MODEL_SIGNING_PRIVATE_KEY_PEM;
  if (!modelPath || !outputPath || !publisherKeyId || !version || !sourceUrl || !privateKeyPem) {
    throw new Error(
      'Kullanım: node scripts/create-model-manifest.mjs <model> <manifest.json> <key-id> <version> <https-source-url>; private key BURTEKS_MODEL_SIGNING_PRIVATE_KEY_PEM ortam değişkeninden alınır.'
    );
  }
  const manifest = await createSignedAndroidModelManifest({
    modelPath,
    privateKeyPem,
    publisherKeyId,
    version,
    sourceUrl
  });
  await writeFile(outputPath, JSON.stringify(manifest, null, 2) + '\n', {
    encoding: 'utf8',
    flag: 'wx',
    mode: 0o600
  });
  process.stdout.write('İmzalı model manifesti oluşturuldu. Private key dosyaya yazılmadı.\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli().catch((error) => {
    process.stderr.write((error?.message || 'Manifest oluşturulamadı.') + '\n');
    process.exitCode = 1;
  });
}
