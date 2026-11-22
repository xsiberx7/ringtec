import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAcademyCourse } from '../../../src/core/academy.mjs';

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
