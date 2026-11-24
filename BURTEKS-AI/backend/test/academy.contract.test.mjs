import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAcademyCourse } from '../../../src/core/academy.mjs';
import { createAcademyProgressStore, validateAcademyProgress } from '../../../src/core/academy-progress.mjs';
import { ACADEMY_COURSES } from '../../../src/app/academy-catalog.js';

function course(overrides = {}) {
  return {
    courseId: 'COURSE-01',
    title: 'Textile fundamentals',
    summary: 'Introductory educational course.',
    category: 'TEXTILE_FUNDAMENTALS',
    level: 'BEGINNER',
    modules: [{
      moduleId: 'MOD-01',
      title: 'Introduction',
      lessons: [{
        lessonId: 'LESSON-01',
        title: 'Textile overview',
        learningObjectives: ['Explain basic textile terminology.'],
        contentBlocks: [{ type: 'TEXT', body: 'Educational overview content.' }],
        estimatedMinutes: 15
      }]
    }],
    ...overrides
  };
}

test('academy course normalizes a valid educational course', () => {
  const result = validateAcademyCourse(course());
  assert.equal(result.courseId, 'COURSE-01');
  assert.equal(result.lessonCount, 1);
  assert.equal(result.usageScope, 'EDUCATIONAL_CONTENT');
  assert.equal(result.status, 'DRAFT');
  assert.ok(Object.isFrozen(result.modules[0].lessons[0].contentBlocks[0]));
});

test('academy course rejects unsupported taxonomy and empty learning content', () => {
  assert.throws(() => validateAcademyCourse(course({ level: 'EXPERT' })));
  assert.throws(() => validateAcademyCourse(course({
    modules: [{ moduleId: 'MOD-01', title: 'Empty', lessons: [] }]
  })));
  const noObjective = course();
  noObjective.modules[0].lessons[0].learningObjectives = [];
  assert.throws(() => validateAcademyCourse(noObjective));
});

test('academy course validates prerequisite references and prevents cycles', () => {
  const withPrerequisite = course();
  withPrerequisite.modules[0].lessons.push({
    lessonId: 'LESSON-02',
    title: 'Next lesson',
    learningObjectives: ['Apply introductory concepts.'],
    contentBlocks: [{ type: 'EXAMPLE', body: 'A non-operational learning example.' }],
    estimatedMinutes: 20,
    prerequisiteLessonIds: ['LESSON-01']
  });
  assert.equal(validateAcademyCourse(withPrerequisite).lessonCount, 2);

  const missing = course();
  missing.modules[0].lessons[0].prerequisiteLessonIds = ['LESSON-MISSING'];
  assert.throws(() => validateAcademyCourse(missing));

  const cyclic = course();
  cyclic.modules[0].lessons.push({
    lessonId: 'LESSON-02',
    title: 'Next lesson',
    learningObjectives: ['Apply concepts.'],
    contentBlocks: [{ type: 'TEXT', body: 'Learning text.' }],
    estimatedMinutes: 10,
    prerequisiteLessonIds: ['LESSON-01']
  });
  cyclic.modules[0].lessons[0].prerequisiteLessonIds = ['LESSON-02'];
  assert.throws(() => validateAcademyCourse(cyclic));
});

test('academy course rejects duplicate module and lesson identifiers', () => {
  const duplicate = course();
  duplicate.modules.push(duplicate.modules[0]);
  assert.throws(() => validateAcademyCourse(duplicate));
});


test('academy course preserves validated related glossary term identifiers', () => {
  const input = course();
  input.modules[0].lessons[0].relatedTermIds = ['GLOSSARY-FIBER', 'GLOSSARY-YARN'];
  const result = validateAcademyCourse(input);
  const links = result.modules[0].lessons[0].relatedTermIds;
  assert.deepEqual(links, ['GLOSSARY-FIBER', 'GLOSSARY-YARN']);
  assert.ok(Object.isFrozen(links));
  assert.throws(() => validateAcademyCourse(course({
    modules: [{ moduleId: 'MOD-01', title: 'Module', lessons: [{
      lessonId: 'LESSON-01', title: 'Lesson', learningObjectives: ['Objective'],
      contentBlocks: [{ type: 'TEXT', body: 'Body' }], estimatedMinutes: 10,
      relatedTermIds: ['TERM-ONE', 'TERM-ONE']
    }] }]
  })));
});


test('Academy progress stores only known completed lesson IDs locally', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  };
  const store = createAcademyProgressStore(storage, ['LESSON-01', 'LESSON-02']);
  assert.deepEqual(store.load().completedLessonIds, []);
  const one = store.setCompleted('LESSON-01', true);
  assert.deepEqual(one.completedLessonIds, ['LESSON-01']);
  assert.ok(Object.isFrozen(one));
  assert.ok(Object.isFrozen(one.completedLessonIds));
  assert.deepEqual(store.load().completedLessonIds, ['LESSON-01']);
  const reloadedStore = createAcademyProgressStore(storage, ['LESSON-01', 'LESSON-02']);
  assert.deepEqual(reloadedStore.load().completedLessonIds, ['LESSON-01']);
  const two = store.setCompleted('LESSON-02', true);
  assert.deepEqual(two.completedLessonIds, ['LESSON-01', 'LESSON-02']);
  const undone = store.setCompleted('LESSON-01', false);
  assert.deepEqual(undone.completedLessonIds, ['LESSON-02']);
  assert.throws(() => store.setCompleted('LESSON-UNKNOWN', true));
  assert.throws(() => store.setCompleted('LESSON-02', 'yes'));
  store.clear();
  assert.deepEqual(store.load().completedLessonIds, []);
});

test('Academy progress rejects duplicate, unknown and malformed lesson identifiers', () => {
  assert.throws(() => validateAcademyProgress({
    schemaVersion: 1, completedLessonIds: ['LESSON-01', 'LESSON-01']
  }, ['LESSON-01']));
  assert.throws(() => validateAcademyProgress({
    schemaVersion: 1, completedLessonIds: ['LESSON-UNKNOWN']
  }, ['LESSON-01']));
  assert.throws(() => validateAcademyProgress({
    schemaVersion: 2, completedLessonIds: []
  }, ['LESSON-01']));
  const values = new Map([['burteks-ai:academy-progress:v1', '{bad json']]);
  const store = createAcademyProgressStore({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  }, ['LESSON-01']);
  assert.throws(() => store.load(), /bozuk veya uyumsuz/);
  assert.equal(values.get('burteks-ai:academy-progress:v1'), '{bad json');
});


test('Academy progress reports when device storage is unavailable without overwriting it', () => {
  const store = createAcademyProgressStore({
    getItem: () => { throw new Error('storage unavailable'); },
    setItem: () => { throw new Error('storage unavailable'); },
    removeItem: () => { throw new Error('storage unavailable'); }
  }, ['LESSON-01']);
  assert.throws(() => store.load(), /yerel depodan okunamadı/);
  assert.throws(() => store.setCompleted('LESSON-01', true), /yerel depodan okunamadı/);
  assert.throws(() => store.clear());
});


test('Academy includes the introductory textile quality course and linked lesson prerequisites', () => {
  const course = ACADEMY_COURSES.find((item) => item.courseId === 'COURSE-TEXTILE-QUALITY-01');
  assert.ok(course);
  assert.equal(course.lessonCount, 2);
  const lessons = course.modules.flatMap((module) => module.lessons);
  assert.deepEqual(lessons[1].prerequisiteLessonIds, ['LESSON-TEXTILE-QUALITY-01']);
  assert.ok(lessons.every((lesson) => lesson.contentBlocks.some((block) => block.type === 'CAUTION')));
  assert.equal(course.usageScope, 'EDUCATIONAL_CONTENT');
});


test('Academy progress backup round-trips validated data and rejects invalid backups without changing existing data', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  };
  const store = createAcademyProgressStore(storage, ['LESSON-01', 'LESSON-02']);
  store.setCompleted('LESSON-02', true);
  const backup = store.exportBackup();
  store.clear();
  assert.deepEqual(store.importBackup(backup).completedLessonIds, ['LESSON-02']);
  const before = values.get('burteks-ai:academy-progress:v1');
  assert.throws(() => store.importBackup('{invalid'), /JSON değil/);
  assert.throws(() => store.importBackup(JSON.stringify({
    format: 'BURTEKS-AI-ACADEMY-PROGRESS',
    formatVersion: 1,
    progress: { schemaVersion: 1, completedLessonIds: ['LESSON-UNKNOWN'] }
  })), /Ders katalogda bulunamadı/);
  assert.throws(() => store.importBackup(JSON.stringify({
    format: 'BURTEKS-AI-ACADEMY-PROGRESS',
    formatVersion: 2,
    progress: { schemaVersion: 1, completedLessonIds: [] }
  })), /sürümü desteklenmiyor/);
  assert.equal(values.get('burteks-ai:academy-progress:v1'), before);
  assert.throws(() => store.importBackup('x'.repeat(70000)), /64 KB sınırını aşıyor/);
});

test('Academy progress backup storage failure does not claim import success', () => {
  let value = JSON.stringify({ schemaVersion: 1, completedLessonIds: ['LESSON-01'] });
  const store = createAcademyProgressStore({
    getItem: () => value,
    setItem: () => { throw new Error('storage failure'); },
    removeItem: () => {}
  }, ['LESSON-01', 'LESSON-02']);
  const backup = JSON.stringify({
    format: 'BURTEKS-AI-ACADEMY-PROGRESS',
    formatVersion: 1,
    progress: { schemaVersion: 1, completedLessonIds: ['LESSON-02'] }
  });
  assert.throws(() => store.importBackup(backup), /storage failure/);
  assert.equal(value, JSON.stringify({ schemaVersion: 1, completedLessonIds: ['LESSON-01'] }));
});

test('Academy progress remains recoverable through backup when course catalog changes', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  };
  const originalStore = createAcademyProgressStore(storage, ['LESSON-01', 'LESSON-02']);
  originalStore.setCompleted('LESSON-02', true);
  const backup = originalStore.exportBackup();

  const changedCatalogStore = createAcademyProgressStore(storage, ['LESSON-01']);
  assert.throws(() => changedCatalogStore.load(), /bozuk veya uyumsuz/);
  assert.throws(() => changedCatalogStore.setCompleted('LESSON-01', true), /bozuk veya uyumsuz/);
  assert.ok(values.get('burteks-ai:academy-progress:v1'));

  const restoredWithOriginalCatalog = createAcademyProgressStore(storage, ['LESSON-01', 'LESSON-02']);
  assert.deepEqual(restoredWithOriginalCatalog.importBackup(backup).completedLessonIds, ['LESSON-02']);
});

test('Academy exposes the shrinkage learning course and conceptual worked example', () => {
  const course = ACADEMY_COURSES.find(item => item.courseId === 'COURSE-FABRIC-SHRINKAGE-01');
  assert.ok(course);
  assert.equal(course.lessonCount, 2);
  const lessons = course.modules.flatMap(module => module.lessons);
  assert.deepEqual(lessons[1].prerequisiteLessonIds, ['LESSON-FABRIC-SHRINKAGE-01']);
  assert.ok(lessons[1].contentBlocks.some(block => block.type === 'EXAMPLE'));
  assert.ok(lessons.every(lesson => lesson.relatedTermIds.includes('GLOSSARY-SHRINKAGE')));
});
