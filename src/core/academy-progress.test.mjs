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

test('invalid persisted JSON or schema safely loads as empty progress', () => {
  const malformedJson = createAcademyProgressStore(memoryStorage('{'), knownLessons);
  assert.deepEqual(malformedJson.load().completedLessonIds, []);

  const malformedSchema = createAcademyProgressStore(
    memoryStorage(JSON.stringify({ schemaVersion: 2, completedLessonIds: ['LESSON-ONE'] })),
    knownLessons
  );
  assert.deepEqual(malformedSchema.load().completedLessonIds, []);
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
