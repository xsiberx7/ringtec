import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createQualityApiError,
  getQualityReportViewState,
  normalizeQualityApiEnvelope,
  TEXORA_QUALITY_API_SCHEMA_VERSION
} from '../src/app/texora-quality-api-contract.js';

test('normalizes a valid paginated report list envelope', () => {
  const result = normalizeQualityApiEnvelope({
    schema_version: TEXORA_QUALITY_API_SCHEMA_VERSION,
    ok: true,
    data: { items: [{ id: 'report-1' }], page: { limit: 20, offset: 0, total: 1 } }
  }, { expected: 'list' });
  assert.equal(result.ok, true);
  assert.equal(result.data.items.length, 1);
});

test('rejects malformed and incompatible envelopes', () => {
  assert.equal(normalizeQualityApiEnvelope(null).kind, 'invalid');
  assert.equal(normalizeQualityApiEnvelope({ schema_version: 99, ok: true }).kind, 'version_mismatch');
  assert.equal(normalizeQualityApiEnvelope({ schema_version: 1, ok: true, data: {} }, { expected: 'list' }).kind, 'invalid');
});

test('maps server errors to the stable error code set', () => {
  const result = normalizeQualityApiEnvelope({
    schema_version: 1, ok: false,
    error: { code: 'UNKNOWN_CODE', message: 'failure' }
  });
  assert.equal(result.error.error.code, 'INTERNAL');
  assert.equal(createQualityApiError('FORBIDDEN').error.code, 'FORBIDDEN');
});

test('distinguishes loading, empty, error, missing detail and ready states', () => {
  assert.equal(getQualityReportViewState({ loading: true }).state, 'loading');
  assert.equal(getQualityReportViewState({ items: [] }).state, 'empty');
  assert.equal(getQualityReportViewState({ error: new Error('offline') }).state, 'error');
  assert.equal(getQualityReportViewState({ detail: null }).state, 'not_found');
  assert.equal(getQualityReportViewState({ items: [{ id: 'x' }] }).state, 'ready');
});
