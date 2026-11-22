import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('educational knowledge migration enforces traceability and non-operational scope', async () => {
  const sql = await readFile(new URL('../database/migrations/001_educational_knowledge.sql', import.meta.url), 'utf8');
  assert.match(sql, /CREATE TABLE IF NOT EXISTS knowledge_sources/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS technical_claims/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS technical_claim_sources/i);
  assert.match(sql, /REFERENCES knowledge_sources\(id\) ON DELETE RESTRICT/i);
  assert.match(sql, /review_status = 'REVIEWED'.*reviewed_by IS NOT NULL/s);
  assert.match(sql, /valid_to >= valid_from/i);
  assert.match(sql, /usage_scope = 'EDUCATIONAL_REFERENCE'/i);
  assert.doesNotMatch(sql, /CREATE TABLE IF NOT EXISTS (production_orders|inventory|quality_records|maintenance_work_orders)/i);
});
