import test from 'node:test';
import assert from 'node:assert/strict';
import { createAcademyProgressStore } from '../../../src/core/academy-progress.mjs';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key)
  };
}

test('academy progress backup rejects invalid payload without overwriting current progress', () => {
  const storage = memoryStorage();
  const store = createAcademyProgressStore(storage, ['LESSON-01', 'LESSON-02']);
  store.setCompleted('LESSON-01', true);
  const before = store.exportBackup();
  assert.throws(() => store.importBackup(JSON.stringify({
    format: 'BURTEKS-AI-ACADEMY-PROGRESS',
    formatVersion: 1,
    progress: { schemaVersion: 1, completedLessonIds: ['UNKNOWN-LESSON'] }
  })));
  assert.deepEqual(store.load().completedLessonIds, ['LESSON-01']);
  assert.equal(store.exportBackup(), before);
});

test('academy progress backup byte limit and format guard reject before writing', () => {
  const storage = memoryStorage();
  const store = createAcademyProgressStore(storage, ['LESSON-01']);
  assert.throws(() => store.importBackup('x'.repeat(65537)), /64 KB/);
  assert.throws(() => store.importBackup(JSON.stringify({
    format: 'OTHER', formatVersion: 1, progress: { schemaVersion: 1, completedLessonIds: [] }
  })), /biçimi/);
  assert.deepEqual(store.load().completedLessonIds, []);
});

test('academy progress store rejects duplicate lesson catalog and normalizes imported completion order', () => {
  assert.throws(() => createAcademyProgressStore(memoryStorage(), ['LESSON-01', 'LESSON-01']), /yinelenen/);
  const store = createAcademyProgressStore(memoryStorage(), ['LESSON-01', 'LESSON-02']);
  const backup = JSON.stringify({
    format: 'BURTEKS-AI-ACADEMY-PROGRESS',
    formatVersion: 1,
    progress: { schemaVersion: 1, completedLessonIds: ['LESSON-02', 'LESSON-01'] }
  });
  const imported = store.importBackup(backup);
  assert.deepEqual(imported.completedLessonIds, ['LESSON-01', 'LESSON-02']);
  assert.deepEqual(store.load().completedLessonIds, ['LESSON-01', 'LESSON-02']);
});

test('academy progress rejects prototype-bearing payloads before normalization', () => {
  const storage = memoryStorage();
  const store = createAcademyProgressStore(storage, ['LESSON-01']);
  const inherited = Object.create({ schemaVersion: 1 });
  inherited.completedLessonIds = [];
  assert.throws(() => store.importBackup(JSON.stringify({
    format: 'BURTEKS-AI-ACADEMY-PROGRESS', formatVersion: 1, progress: inherited
  })), /JSON|biçimi|geçerli/);
  assert.throws(() => store.importBackup(JSON.stringify({
    format: 'BURTEKS-AI-ACADEMY-PROGRESS', formatVersion: 1,
    progress: { schemaVersion: 1, completedLessonIds: [] }
  }).replace('"schemaVersion": 1', '"schemaVersion": 1')), /bozuk|uyumsuz|sürümü/);
});

