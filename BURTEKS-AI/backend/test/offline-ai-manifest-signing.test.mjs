import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, verify } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSignedAndroidModelManifest } from '../../../scripts/create-model-manifest.mjs';
import { verifyOfflineModelManifest } from '../../../src/core/offline-ai-model-manifest.mjs';

test('Android model manifest generator signs the exact payload with a P-256 key', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'burteks-manifest-'));
  try {
    const modelPath = join(directory, 'Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm');
    await writeFile(modelPath, Buffer.from('model-fixture-bytes'));
    const { privateKey, publicKey } = generateKeyPairSync('ec', {
      namedCurve: 'prime256v1',
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' }
    });

    const manifest = await createSignedAndroidModelManifest({
      modelPath,
      privateKeyPem: privateKey,
      publisherKeyId: 'burteks-model-release-v1',
      version: '1.0.0',
      sourceUrl: 'https://models.example.org/Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm'
    });
    const payload = JSON.parse(manifest.signedManifestPayload);
    const signature = Buffer.from(manifest.publisherSignatureBase64, 'base64');

    assert.equal(manifest.schemaVersion, 1);
    assert.equal(manifest.signatureAlgorithm, 'SHA256withECDSA');
    assert.equal(manifest.publisherKeyId, payload.signerId);
    assert.equal(payload.filename, 'Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm');
    assert.equal(payload.bytes, Buffer.byteLength('model-fixture-bytes'));
    assert.equal(payload.sha256.length, 64);
    assert.equal(verify('sha256', Buffer.from(manifest.signedManifestPayload), publicKey, signature), true);
    const validated = await verifyOfflineModelManifest(manifest, {
      trustedSignerId: manifest.signerId,
      verifySignature: async (payload, encodedSignature) => verify(
        'sha256',
        Buffer.from(JSON.stringify(payload), 'utf8'),
        publicKey,
        Buffer.from(encodedSignature, 'base64')
      )
    });
    assert.equal(validated.trusted, true);
    assert.equal(validated.sha256, payload.sha256);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('Android manifest generator rejects non-P256 keys and insecure source URLs', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'burteks-manifest-invalid-'));
  try {
    const modelPath = join(directory, 'model.litertlm');
    await writeFile(modelPath, Buffer.from('model'));
    const rsa = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' }
    });
    const base = {
      modelPath,
      privateKeyPem: rsa.privateKey,
      publisherKeyId: 'burteks-model-release-v1',
      version: '1.0.0',
      sourceUrl: 'https://models.example.org/model.litertlm'
    };
    await assert.rejects(() => createSignedAndroidModelManifest(base), /P-256/);

    const ec = generateKeyPairSync('ec', {
      namedCurve: 'prime256v1',
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' }
    });
    await assert.rejects(() => createSignedAndroidModelManifest({
      ...base,
      privateKeyPem: ec.privateKey,
      sourceUrl: 'http://models.example.org/model.litertlm'
    }), /HTTPS/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
