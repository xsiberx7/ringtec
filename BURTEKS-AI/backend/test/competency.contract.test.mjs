import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCompetencyFramework,
  recommendCompetencyLearningPath
} from '../../../src/core/competency.mjs';

function framework(overrides = {}) {
  return {
    frameworkId: 'FRAMEWORK-01',
    version: '1.0',
    competencies: [{
      competencyId: 'YARN-COUNT',
      domain: 'TEXTILE_CALCULATIONS',
      title: 'Yarn count understanding',
      description: 'Educational understanding of yarn count systems.',
      levels: [
        { level: 1, descriptor: 'Recognizes basic terms.' },
        { level: 2, descriptor: 'Explains common count units.' },
        { level: 3, descriptor: 'Converts common count systems.' },
        { level: 4, descriptor: 'Compares conversion assumptions.' },
        { level: 5, descriptor: 'Critically evaluates advanced cases.' }
      ],
      courseIds: ['COURSE-COUNT']
    }],
    ...overrides
  };
}

test('competency framework validates a five-level educational rubric', () => {
  const result = validateCompetencyFramework(framework());
  assert.equal(result.usageScope, 'EDUCATIONAL_COMPETENCY_FRAMEWORK');
  assert.equal(result.competencies[0].levels.length, 5);
});

test('competency framework rejects missing levels and duplicate identifiers', () => {
  const invalid = framework();
  invalid.competencies[0].levels.pop();
  assert.throws(() => validateCompetencyFramework(invalid));
  const duplicate = framework();
  duplicate.competencies.push(duplicate.competencies[0]);
  assert.throws(() => validateCompetencyFramework(duplicate));
});

test('learning path prioritizes largest educational competency gaps', () => {
  const validated = validateCompetencyFramework(framework({
    competencies: [
      ...framework().competencies,
      {
        competencyId: 'FABRIC-GSM',
        domain: 'TEXTILE_CALCULATIONS',
        title: 'Fabric GSM understanding',
        description: 'Educational understanding of fabric mass per area.',
        levels: [1, 2, 3, 4, 5].map((level) => ({ level, descriptor: `Level ${level}` })),
        courseIds: ['COURSE-GSM']
      }
    ]
  }));
  const path = recommendCompetencyLearningPath(validated, { 'YARN-COUNT': 2 }, 4);
  assert.equal(path[0].competencyId, 'FABRIC-GSM');
  assert.equal(path[0].gap, 4);
  assert.equal(path[1].gap, 2);
  assert.throws(() => recommendCompetencyLearningPath(validated, { UNKNOWN: 2 }));
});
