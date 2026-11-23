import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/app/main.js', import.meta.url), 'utf8');

test('Stage 609 routes the assistant home to the loaded native offline runtime', () => {
  assert.match(source, /async function isOfflineAiRuntimeLoaded\(/);
  assert.match(source, /bridge\.getRuntimeStatus\(\)/);
  assert.match(source, /await isOfflineAiRuntimeLoaded\(\)/);
  assert.match(source, /generateWithOfflineAi\(groundedPayload\)/);
});

test('Stage 609 builds a reviewed-evidence teacher request before offline inference', () => {
  assert.match(source, /buildTechnicalTeacherContext\(store\.load\(\), \{ query: text \}\)/);
  assert.match(source, /buildGroundedTeacherRequest\(teacherContext\)/);
  assert.match(source, /teacherRequest\.mode !== 'GROUNDED_GENERATION'/);
  assert.match(source, /groundedPayload\.length > 7600/);
});

test('Stage 609 validates model JSON and citations before displaying the answer', () => {
  assert.match(source, /const parsedResponse = JSON\.parse\(rawResponse\)/);
  assert.match(source, /validateGroundedTeacherAnswer\(teacherContext, parsedResponse\)/);
  assert.match(source, /Kaynaklar:/);
});

test('Stage 609 does not silently replace a failed loaded-model answer with a heuristic answer', () => {
  const start = source.indexOf('if (text && attachments.length === 0 && await isOfflineAiRuntimeLoaded())');
  const end = source.indexOf('const result=processAssistantMessage(context)', start);
  assert.ok(start >= 0 && end > start);
  const guarded = source.slice(start, end);
  assert.match(guarded, /catch \(error\)/);
  assert.match(guarded, /Çevrimdışı yapay zekâ yanıtı doğrulanamadı/);
  assert.match(guarded, /return;/);
});
