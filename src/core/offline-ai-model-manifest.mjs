const MAX_MODEL_BYTES = 1_500_000_000;
const SAFE_FILENAME = /^[A-Za-z0-9._-]{1,120}$/;
const SHA256 = /^[a-f0-9]{64}$/i;

/**
 * Validates a signed model manifest. Signature verification is injected so
 * the application never treats user-entered hashes or unsigned JSON as trusted.
 * The signer public key must be pinned by the application release process.
 */
export async function verifyOfflineModelManifest(manifest, { verifySignature, trustedSignerId } = {}) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    throw new TypeError('İmzalı model manifesti gerekli.');
  }
  if (typeof verifySignature !== 'function' || typeof trustedSignerId !== 'string' || !trustedSignerId) {
    throw new TypeError('Güvenilir imzalayıcı doğrulayıcısı yapılandırılmamış.');
  }
  if (manifest.schemaVersion !== 1) throw new TypeError('Desteklenmeyen manifest şeması.');
  if (manifest.signerId !== trustedSignerId) throw new Error('Model manifesti güvenilir imzalayıcıya ait değil.');
  if (typeof manifest.filename !== 'string' || !SAFE_FILENAME.test(manifest.filename)) {
    throw new TypeError('Manifest dosya adı güvenli değil.');
  }
  if (typeof manifest.sha256 !== 'string' || !SHA256.test(manifest.sha256)) {
    throw new TypeError('Manifest SHA-256 özeti geçerli değil.');
  }
  if (!Number.isSafeInteger(manifest.bytes) || manifest.bytes <= 0 || manifest.bytes > MAX_MODEL_BYTES) {
    throw new RangeError('Manifest dosya boyutu sınır dışında.');
  }
  if (typeof manifest.version !== 'string' || manifest.version.length > 80 || !manifest.version.trim()) {
    throw new TypeError('Model sürümü eksik veya geçersiz.');
  }
  let source;
  try { source = new URL(manifest.sourceUrl); } catch { throw new TypeError('Model kaynağı URL biçiminde değil.'); }
  if (source.protocol !== 'https:' || source.username || source.password) {
    throw new TypeError('Model kaynağı HTTPS olmalı ve kullanıcı bilgisi içermemeli.');
  }
  if (typeof manifest.signature !== 'string' || manifest.signature.length < 16 || manifest.signature.length > 2048) {
    throw new TypeError('Manifest imzası eksik veya geçersiz.');
  }
  const signedPayload = {
    schemaVersion: manifest.schemaVersion,
    signerId: manifest.signerId,
    filename: manifest.filename,
    sha256: manifest.sha256.toLowerCase(),
    bytes: manifest.bytes,
    version: manifest.version,
    sourceUrl: source.href
  };
  const verified = await verifySignature(signedPayload, manifest.signature);
  if (verified !== true) throw new Error('Model manifesti imza doğrulamasından geçmedi.');
  return Object.freeze({ ...signedPayload, signature: manifest.signature, trusted: true });
}
