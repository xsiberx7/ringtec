import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyOfflineModelManifest } from '../../../src/core/offline-ai-model-manifest.mjs';

const valid = {
  schemaVersion: 1,
  signerId: 'burteks-model-release-v1',
  filename: 'Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm',
  sha256: 'a'.repeat(64),
  bytes: 932_000_000,
  version: '1.0.0',
  sourceUrl: 'https://models.example.org/burteks/model.litertlm',
  signature: 'base64-signature-placeholder'
};

test('signed manifest requires an explicitly configured trusted signer', async () => {
  await assert.rejects(() => verifyOfflineModelManifest(valid), /doğrulayıcısı yapılandırılmamış/);
  await assert.rejects(() => verifyOfflineModelManifest(valid, {
    trustedSignerId: 'other-signer',
    verifySignature: async () => true
  }), /güvenilir imzalayıcıya ait değil/);
});

test('manifest becomes trusted only after the injected signature verifier accepts it', async () => {
  const result = await verifyOfflineModelManifest(valid, {
    trustedSignerId: valid.signerId,
    verifySignature: async (payload, signature) => payload.sha256 === valid.sha256 && signature === valid.signature
  });
  assert.equal(result.trusted, true);
  assert.equal(result.sha256, valid.sha256);
  await assert.rejects(() => verifyOfflineModelManifest(valid, {
    trustedSignerId: valid.signerId,
    verifySignature: async () => false
  }), /imza doğrulamasından geçmedi/);
});

test('manifest rejects insecure URLs, unsafe filenames and oversized artifacts', async () => {
  const options = { trustedSignerId: valid.signerId, verifySignature: async () => true };
  await assert.rejects(() => verifyOfflineModelManifest({ ...valid, sourceUrl: 'http://models.example.org/file' }, options), /HTTPS/);
  await assert.rejects(() => verifyOfflineModelManifest({ ...valid, filename: '../model' }, options), /dosya adı güvenli değil/);
  await assert.rejects(() => verifyOfflineModelManifest({ ...valid, bytes: 1_500_000_001 }, options), /boyutu sınır dışında/);
});
