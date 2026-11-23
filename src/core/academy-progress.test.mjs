import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAcademyProgressStore,
  validateAcademyProgress
} from './academy-progress.mjs';

function memoryStorage(initial = null) {
  let value = initial;
  return {
    getItem(key) {
      assert.equal(key, 'burteks-ai:academy-progress:v1');
      return value;
    },
    setItem(key, next) {
      assert.equal(key, 'burteks-ai:academy-progress:v1');
      value = next;
    },
    removeItem(key) {
      assert.equal(key, 'burteks-ai:academy-progress:v1');
      value = null;
    },
    inspect() {
      return value;
    }
  };
}

const knownLessons = ['LESSON-ONE', 'LESSON-TWO', 'LESSON-THREE'];

test('empty store returns a versioned empty progress snapshot', () => {
  const store = createAcademyProgressStore(memoryStorage(), knownLessons);
  assert.deepEqual(store.load(), {
    schemaVersion: 1,
    completedLessonIds: []
  });
});

test('completion is persisted, sorted, and can be toggled off', () => {
  const storage = memoryStorage();
  const store = createAcademyProgressStore(storage, knownLessons);

  store.setCompleted('LESSON-TWO', true);
  store.setCompleted('LESSON-ONE', true);
  assert.deepEqual(store.load().completedLessonIds, ['LESSON-ONE', 'LESSON-TWO']);
  assert.deepEqual(JSON.parse(storage.inspect()).completedLessonIds, ['LESSON-ONE', 'LESSON-TWO']);

  store.setCompleted('LESSON-TWO', false);
  assert.deepEqual(store.load().completedLessonIds, ['LESSON-ONE']);
});

test('repeating the same completion state is idempotent', () => {
  const store = createAcademyProgressStore(memoryStorage(), knownLessons);
  store.setCompleted('LESSON-ONE', true);
  store.setCompleted('LESSON-ONE', true);
  assert.deepEqual(store.load().completedLessonIds, ['LESSON-ONE']);
});

test('clear removes only the academy progress key', () => {
  const storage = memoryStorage();
  const store = createAcademyProgressStore(storage, knownLessons);
  store.setCompleted('LESSON-ONE', true);
  assert.deepEqual(store.clear(), { schemaVersion: 1, completedLessonIds: [] });
  assert.equal(storage.inspect(), null);
});

test('unknown lesson IDs and non-boolean completion values are rejected', () => {
  const store = createAcademyProgressStore(memoryStorage(), knownLessons);
  assert.throws(() => store.setCompleted('LESSON-MISSING', true), /Ders katalogda bulunamadı/);
  assert.throws(() => store.setCompleted('LESSON-ONE', 1), /boolean olmalıdır/);
});

test('corrupt persisted JSON or schema is reported instead of appearing as empty progress', () => {
  const malformedJson = createAcademyProgressStore(memoryStorage('{'), knownLessons);
  assert.throws(() => malformedJson.load(), /bozuk veya uyumsuz/);

  const malformedSchema = createAcademyProgressStore(
    memoryStorage(JSON.stringify({ schemaVersion: 2, completedLessonIds: ['LESSON-ONE'] })),
    knownLessons
  );
  assert.throws(() => malformedSchema.load(), /bozuk veya uyumsuz/);
});

test('progress validation rejects duplicate, unknown, malformed, and excessive lesson IDs', () => {
  assert.throws(() => validateAcademyProgress({
    schemaVersion: 1,
    completedLessonIds: ['LESSON-ONE', 'LESSON-ONE']
  }, knownLessons), /yinelenen veya fazla/);

  assert.throws(() => validateAcademyProgress({
    schemaVersion: 1,
    completedLessonIds: ['LESSON-UNKNOWN']
  }, knownLessons), /katalogda bulunamadı/);

  assert.throws(() => validateAcademyProgress({
    schemaVersion: 1,
    completedLessonIds: ['bad id']
  }, knownLessons), /Ders kimliği geçersiz/);

  assert.throws(() => validateAcademyProgress({
    schemaVersion: 1,
    completedLessonIds: ['LESSON-ONE']
  }, ['LESSON-ONE', 'LESSON-ONE']), /benzersiz olmalıdır/);
});

test('progress validation rejects invalid containers and unsupported schema versions', () => {
  assert.throws(() => validateAcademyProgress(null, knownLessons), /bir nesne olmalıdır/);
  assert.throws(() => validateAcademyProgress([], knownLessons), /bir nesne olmalıdır/);
  assert.throws(() => validateAcademyProgress({
    schemaVersion: 1,
    completedLessonIds: 'LESSON-ONE'
  }, knownLessons), /sürümü veya ders listesi geçersiz/);
  assert.throws(() => validateAcademyProgress({
    schemaVersion: 2,
    completedLessonIds: []
  }, knownLessons), /sürümü veya ders listesi geçersiz/);
});

test('store rejects missing storage methods and duplicate catalog IDs', () => {
  assert.throws(() => createAcademyProgressStore({}, knownLessons), /uyumlu yerel depolama/);
  assert.throws(() => createAcademyProgressStore(memoryStorage(), ['LESSON-ONE', 'LESSON-ONE']), /yinelenen kimlik/);
  assert.throws(() => createAcademyProgressStore(memoryStorage(), 'LESSON-ONE'), /bir dizi olmalıdır/);
});

test('progress snapshots and completed lesson arrays are immutable', () => {
  const progress = validateAcademyProgress({
    schemaVersion: 1,
    completedLessonIds: ['LESSON-ONE']
  }, knownLessons);
  assert.equal(Object.isFrozen(progress), true);
  assert.equal(Object.isFrozen(progress.completedLessonIds), true);
  assert.throws(() => progress.completedLessonIds.push('LESSON-TWO'), TypeError);
});


test('backup export and import round-trip only the validated academy progress', () => {
  const source = createAcademyProgressStore(memoryStorage(), knownLessons);
  source.setCompleted('LESSON-THREE', true);
  source.setCompleted('LESSON-ONE', true);

  const backup = source.exportBackup();
  const target = createAcademyProgressStore(memoryStorage(), knownLessons);
  const restored = target.importBackup(backup);

  assert.deepEqual(restored.completedLessonIds, ['LESSON-ONE', 'LESSON-THREE']);
  assert.deepEqual(target.load(), restored);
  assert.equal(JSON.parse(backup).format, 'BURTEKS-AI-ACADEMY-PROGRESS');
  assert.equal(JSON.parse(backup).formatVersion, 1);
});

test('invalid backup payloads are rejected without overwriting existing progress', () => {
  const storage = memoryStorage();
  const store = createAcademyProgressStore(storage, knownLessons);
  store.setCompleted('LESSON-TWO', true);
  const original = storage.inspect();

  const invalidBackups = [
    '{',
    JSON.stringify({ format: 'OTHER', formatVersion: 1, progress: { schemaVersion: 1, completedLessonIds: [] } }),
    JSON.stringify({ format: 'BURTEKS-AI-ACADEMY-PROGRESS', formatVersion: 2, progress: { schemaVersion: 1, completedLessonIds: [] } }),
    JSON.stringify({ format: 'BURTEKS-AI-ACADEMY-PROGRESS', formatVersion: 1, progress: { schemaVersion: 2, completedLessonIds: [] } }),
    JSON.stringify({ format: 'BURTEKS-AI-ACADEMY-PROGRESS', formatVersion: 1, progress: { schemaVersion: 1, completedLessonIds: ['LESSON-UNKNOWN'] } }),
    JSON.stringify({ format: 'BURTEKS-AI-ACADEMY-PROGRESS', formatVersion: 1, progress: { schemaVersion: 1, completedLessonIds: ['LESSON-ONE', 'LESSON-ONE'] } })
  ];

  for (const backup of invalidBackups) {
    assert.throws(() => store.importBackup(backup));
    assert.equal(storage.inspect(), original);
    assert.deepEqual(store.load().completedLessonIds, ['LESSON-TWO']);
  }
});

test('backup import rejects empty, non-string, and oversized input', () => {
  const store = createAcademyProgressStore(memoryStorage(), knownLessons);
  assert.throws(() => store.importBackup(''), /64 KB/);
  assert.throws(() => store.importBackup(null), /64 KB/);
  assert.throws(() => store.importBackup(' '.repeat(64 * 1024 + 1)), /64 KB/);
});

test('backup import validates before a storage write is attempted', () => {
  let writes = 0;
  const storage = {
    getItem: () => null,
    setItem: () => { writes += 1; throw new Error('storage unavailable'); },
    removeItem: () => {}
  };
  const store = createAcademyProgressStore(storage, knownLessons);
  const invalid = JSON.stringify({
    format: 'BURTEKS-AI-ACADEMY-PROGRESS',
    formatVersion: 1,
    progress: { schemaVersion: 1, completedLessonIds: ['LESSON-MISSING'] }
  });
  assert.throws(() => store.importBackup(invalid), /Ders katalogda bulunamadı/);
  assert.equal(writes, 0);
});


test('completed lessons survive creating a fresh store after an application restart', () => {
  const storage = memoryStorage();
  const firstSession = createAcademyProgressStore(storage, knownLessons);
  firstSession.setCompleted('LESSON-THREE', true);
  firstSession.setCompleted('LESSON-ONE', true);

  const reopenedSession = createAcademyProgressStore(storage, knownLessons);
  assert.deepEqual(reopenedSession.load().completedLessonIds, ['LESSON-ONE', 'LESSON-THREE']);
  reopenedSession.setCompleted('LESSON-THREE', false);

  const nextReopen = createAcademyProgressStore(storage, knownLessons);
  assert.deepEqual(nextReopen.load().completedLessonIds, ['LESSON-ONE']);
});

test('restored backup remains available after the destination store is recreated', () => {
  const storage = memoryStorage();
  const destination = createAcademyProgressStore(storage, knownLessons);
  const source = createAcademyProgressStore(memoryStorage(), knownLessons);
  source.setCompleted('LESSON-TWO', true);
  source.setCompleted('LESSON-THREE', true);

  destination.importBackup(source.exportBackup());
  const afterRestart = createAcademyProgressStore(storage, knownLessons);
  assert.deepEqual(afterRestart.load().completedLessonIds, ['LESSON-THREE', 'LESSON-TWO']);
});


test('temporary storage read failure is reported and never overwritten by a later completion', () => {
  const values = new Map();
  let rejectReads = false;
  let writes = 0;
  const storage = {
    getItem(key) {
      if (rejectReads) throw new Error('storage temporarily unavailable');
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      writes += 1;
      values.set(key, value);
    },
    removeItem(key) { values.delete(key); }
  };
  const first = createAcademyProgressStore(storage, knownLessons);
  first.setCompleted('LESSON-ONE', true);
  const saved = values.get('burteks-ai:academy-progress:v1');
  const beforeFailureWrites = writes;
  rejectReads = true;

  assert.throws(() => first.setCompleted('LESSON-TWO', true), /yerel depodan okunamadı/);
  assert.throws(() => first.load(), /yerel depodan okunamadı/);
  assert.equal(writes, beforeFailureWrites);
  assert.equal(values.get('burteks-ai:academy-progress:v1'), saved);
  rejectReads = false;
  const recovered = createAcademyProgressStore(storage, knownLessons);
  assert.deepEqual(recovered.load().completedLessonIds, ['LESSON-ONE']);
});

test('failed Academy backup restore preserves the previous saved progress', () => {
  const values = new Map();
  let rejectWrites = false;
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (rejectWrites) throw new Error('storage quota exceeded');
      values.set(key, value);
    },
    removeItem(key) { values.delete(key); }
  };
  const destination = createAcademyProgressStore(storage, knownLessons);
  destination.setCompleted('LESSON-ONE', true);
  const before = values.get('burteks-ai:academy-progress:v1');
  const source = createAcademyProgressStore(memoryStorage(), knownLessons);
  source.setCompleted('LESSON-TWO', true);
  rejectWrites = true;

  assert.throws(() => destination.importBackup(source.exportBackup()), /storage quota exceeded/);
  assert.equal(values.get('burteks-ai:academy-progress:v1'), before);
  assert.deepEqual(destination.load().completedLessonIds, ['LESSON-ONE']);
});


test('valid academy backup import preserves existing progress when storage write fails', () => {
  let value = null;
  let rejectWrites = false;
  const storage = {
    getItem() { return value; },
    setItem(key, next) {
      if (rejectWrites) throw new Error('storage quota exceeded');
      value = next;
    },
    removeItem() { value = null; }
  };
  const store = createAcademyProgressStore(storage, knownLessons);
  store.setCompleted('LESSON-TWO', true);
  const before = value;
  const backup = JSON.stringify({
    format: 'BURTEKS-AI-ACADEMY-PROGRESS',
    formatVersion: 1,
    progress: { schemaVersion: 1, completedLessonIds: ['LESSON-ONE'] }
  });
  rejectWrites = true;

  assert.throws(() => store.importBackup(backup), /storage quota exceeded/);
  assert.equal(value, before);
  assert.deepEqual(store.load().completedLessonIds, ['LESSON-TWO']);
});

test('academy clear preserves existing progress when local storage removal fails', () => {
  let value = null;
  let rejectRemoval = false;
  const storage = {
    getItem() { return value; },
    setItem(key, next) { value = next; },
    removeItem() {
      if (rejectRemoval) throw new Error('storage removal unavailable');
      value = null;
    }
  };
  const store = createAcademyProgressStore(storage, knownLessons);
  store.setCompleted('LESSON-THREE', true);
  const before = value;
  rejectRemoval = true;

  assert.throws(() => store.clear(), /storage removal unavailable/);
  assert.equal(value, before);
  assert.deepEqual(store.load().completedLessonIds, ['LESSON-THREE']);
});


test('Academy progress quota failure reports an error and preserves the previous record', () => {
  let value = null;
  let rejectWrites = false;
  const storage = {
    getItem() { return value; },
    setItem(key, next) {
      if (rejectWrites) throw new Error('storage quota exceeded');
      value = next;
    },
    removeItem() { value = null; }
  };
  const store = createAcademyProgressStore(storage, knownLessons);
  store.setCompleted('LESSON-ONE', true);
  const before = value;
  rejectWrites = true;

  assert.throws(() => store.setCompleted('LESSON-TWO', true), /kaydedilemedi.*storage quota exceeded/);
  assert.equal(value, before);
  assert.deepEqual(store.load().completedLessonIds, ['LESSON-ONE']);
});


test('future Academy progress schema is rejected without rewriting the stored bytes', () => {
  const raw = JSON.stringify({ schemaVersion: 99, completedLessonIds: ['LESSON-ONE'] });
  const storage = memoryStorage(raw);
  const store = createAcademyProgressStore(storage, knownLessons);
  assert.throws(() => store.load(), /bozuk veya uyumsuz/);
  assert.throws(() => store.setCompleted('LESSON-TWO', true), /bozuk veya uyumsuz/);
  assert.equal(storage.inspect(), raw);
});
