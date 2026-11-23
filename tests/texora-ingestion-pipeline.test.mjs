import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Stage 590 ingestion pipeline is staged, rights-gated and educational-only', async () => {
 const sql=await readFile(new URL('../BURTEKS-AI/backend/database/migrations/003_texora_ingestion_pipeline.sql',import.meta.url),'utf8');
 assert.match(sql,/CREATE TABLE IF NOT EXISTS knowledge_ingestion_jobs/);
 assert.match(sql,/CREATE TABLE IF NOT EXISTS knowledge_ingestion_reviews/);
 for(const state of ['QUEUED','PROCESSING','EXTRACTED','VALIDATING','READY_FOR_REVIEW','PUBLISHED','FAILED','CANCELLED']) assert.ok(sql.includes(state));
 assert.match(sql,/rights_confirmed BOOLEAN NOT NULL DEFAULT FALSE/);
 assert.match(sql,/decision <> 'APPROVED' OR rights_confirmed = TRUE/);
 assert.match(sql,/ON DELETE RESTRICT/);
 assert.ok(!/CREATE TABLE IF NOT EXISTS (orders|live_inventory|production_control|quality_records)/i.test(sql));
});
