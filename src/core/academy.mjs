const COURSE_LEVELS = new Set(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);
const COURSE_CATEGORIES = new Set([
  'TEXTILE_FUNDAMENTALS',
  'FIBERS_AND_MATERIALS',
  'SPINNING',
  'WEAVING',
  'KNITTING',
  'DYEING_FINISHING',
  'QUALITY_TESTING',
  'TEXTILE_CALCULATIONS',
  'MACHINERY_REFERENCE'
]);
const COURSE_STATES = new Set(['DRAFT', 'PUBLISHED', 'ARCHIVED']);
const BLOCK_TYPES = new Set(['TEXT', 'FORMULA_REFERENCE', 'EXAMPLE', 'CAUTION', 'KNOWLEDGE_REFERENCE']);

function object(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`${label} bir nesne olmalıdır.`);
  }
}

function text(value, label, max = 500) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new TypeError(`${label} boş olmayan ve en fazla ${max} karakterlik metin olmalıdır.`);
  }
  return value.trim();
}

function id(value, label) {
  const result = text(value, label, 64);
  if (!/^[A-Z0-9][A-Z0-9._-]{1,63}$/.test(result)) {
    throw new TypeError(`${label} geçerli bir kimlik biçiminde olmalıdır.`);
  }
  return result;
}

function unique(values, label) {
  if (new Set(values).size !== values.length) {
    throw new TypeError(`${label} benzersiz olmalıdır.`);
  }
}

function detectPrerequisiteCycles(lessons) {
  const byId = new Map(lessons.map((lesson) => [lesson.lessonId, lesson]));
  const visiting = new Set();
  const visited = new Set();

  function visit(lessonId) {
    if (visiting.has(lessonId)) throw new TypeError('Ders ön koşullarında döngü bulunamaz.');
    if (visited.has(lessonId)) return;
    visiting.add(lessonId);
    for (const prerequisite of byId.get(lessonId).prerequisiteLessonIds) visit(prerequisite);
    visiting.delete(lessonId);
    visited.add(lessonId);
  }

  for (const lesson of lessons) visit(lesson.lessonId);
}

export function validateAcademyCourse(input) {
  object(input, 'Eğitim');
  const courseId = id(input.courseId, 'courseId');
  const title = text(input.title, 'title', 180);
  const summary = text(input.summary, 'summary', 800);
  const category = input.category;
  const level = input.level;
  const status = input.status ?? 'DRAFT';

  if (!COURSE_CATEGORIES.has(category)) throw new TypeError('category desteklenen eğitim alanlarından biri olmalıdır.');
  if (!COURSE_LEVELS.has(level)) throw new TypeError('level BEGINNER, INTERMEDIATE veya ADVANCED olmalıdır.');
  if (!COURSE_STATES.has(status)) throw new TypeError('status desteklenen eğitim durumlarından biri olmalıdır.');
  if (!Array.isArray(input.modules) || input.modules.length === 0 || input.modules.length > 50) {
    throw new TypeError('Eğitim en az bir ve en fazla 50 modül içermelidir.');
  }

  const moduleIds = [];
  const lessons = [];
  const modules = input.modules.map((module, moduleIndex) => {
    object(module, `modules[${moduleIndex}]`);
    const moduleId = id(module.moduleId, 'moduleId');
    moduleIds.push(moduleId);
    const moduleTitle = text(module.title, 'module.title', 180);
    if (!Array.isArray(module.lessons) || module.lessons.length === 0 || module.lessons.length > 100) {
      throw new TypeError('Her eğitim modülü en az bir ve en fazla 100 ders içermelidir.');
    }

    const normalizedLessons = module.lessons.map((lesson, lessonIndex) => {
      object(lesson, `lessons[${lessonIndex}]`);
      const lessonId = id(lesson.lessonId, 'lessonId');
      if (!Array.isArray(lesson.learningObjectives) || lesson.learningObjectives.length === 0 || lesson.learningObjectives.length > 12) {
        throw new TypeError('Her ders en az bir ve en fazla 12 öğrenme hedefi içermelidir.');
      }
      if (!Array.isArray(lesson.contentBlocks) || lesson.contentBlocks.length === 0 || lesson.contentBlocks.length > 40) {
        throw new TypeError('Her ders en az bir ve en fazla 40 içerik bloğu içermelidir.');
      }
      if (!Number.isInteger(lesson.estimatedMinutes) || lesson.estimatedMinutes < 1 || lesson.estimatedMinutes > 240) {
        throw new TypeError('estimatedMinutes 1 ile 240 arasında tam sayı olmalıdır.');
      }

      const prerequisiteLessonIds = lesson.prerequisiteLessonIds ?? [];
      if (!Array.isArray(prerequisiteLessonIds)) throw new TypeError('prerequisiteLessonIds bir dizi olmalıdır.');
      const normalizedPrerequisites = prerequisiteLessonIds.map((value) => id(value, 'prerequisiteLessonId'));
      unique(normalizedPrerequisites, 'Ön koşul kimlikleri');

      const relatedTermIds = lesson.relatedTermIds ?? [];
      if (!Array.isArray(relatedTermIds) || relatedTermIds.length > 20) {
        throw new TypeError('relatedTermIds en fazla 20 sözlük terimi içermelidir.');
      }
      const normalizedRelatedTermIds = relatedTermIds.map((value) => id(value, 'relatedTermId'));
      unique(normalizedRelatedTermIds, 'İlgili sözlük terimi kimlikleri');

      const contentBlocks = lesson.contentBlocks.map((block) => {
        object(block, 'contentBlock');
        if (!BLOCK_TYPES.has(block.type)) throw new TypeError('İçerik bloğu türü desteklenmiyor.');
        return Object.freeze({
          type: block.type,
          body: text(block.body, 'contentBlock.body', 4000)
        });
      });

      const normalized = Object.freeze({
        lessonId,
        title: text(lesson.title, 'lesson.title', 180),
        learningObjectives: Object.freeze(lesson.learningObjectives.map((item) => text(item, 'learningObjective', 300))),
        contentBlocks: Object.freeze(contentBlocks),
        estimatedMinutes: lesson.estimatedMinutes,
        prerequisiteLessonIds: Object.freeze(normalizedPrerequisites),
        relatedTermIds: Object.freeze(normalizedRelatedTermIds)
      });
      lessons.push(normalized);
      return normalized;
    });

    return Object.freeze({
      moduleId,
      title: moduleTitle,
      lessons: Object.freeze(normalizedLessons)
    });
  });

  unique(moduleIds, 'Modül kimlikleri');
  unique(lessons.map((lesson) => lesson.lessonId), 'Ders kimlikleri');
  const lessonIds = new Set(lessons.map((lesson) => lesson.lessonId));
  for (const lesson of lessons) {
    for (const prerequisite of lesson.prerequisiteLessonIds) {
      if (!lessonIds.has(prerequisite)) throw new TypeError(`Ön koşul dersi bulunamadı: ${prerequisite}`);
      if (prerequisite === lesson.lessonId) throw new TypeError('Bir ders kendisinin ön koşulu olamaz.');
    }
  }
  detectPrerequisiteCycles(lessons);

  return Object.freeze({
    courseId,
    title,
    summary,
    category,
    level,
    status,
    usageScope: 'EDUCATIONAL_CONTENT',
    modules: Object.freeze(modules),
    lessonCount: lessons.length
  });
}


const QUESTION_TYPES = new Set(['SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'TRUE_FALSE']);

export function validateAcademyAssessment(input) {
  object(input, 'Değerlendirme');
  const assessmentId = id(input.assessmentId, 'assessmentId');
  const lessonId = id(input.lessonId, 'lessonId');
  const passMarkPct = input.passMarkPct ?? 70;
  if (!Number.isInteger(passMarkPct) || passMarkPct < 0 || passMarkPct > 100) {
    throw new TypeError('passMarkPct 0 ile 100 arasında tam sayı olmalıdır.');
  }
  if (!Array.isArray(input.questions) || input.questions.length === 0 || input.questions.length > 50) {
    throw new TypeError('Değerlendirme 1 ile 50 arasında soru içermelidir.');
  }

  const questionIds = [];
  const questions = input.questions.map((question) => {
    object(question, 'Soru');
    const questionId = id(question.questionId, 'questionId');
    questionIds.push(questionId);
    if (!QUESTION_TYPES.has(question.type)) throw new TypeError('Soru türü desteklenmiyor.');
    const prompt = text(question.prompt, 'prompt', 800);
    if (!Array.isArray(question.options) || question.options.length < 2 || question.options.length > 6) {
      throw new TypeError('Her soru 2 ile 6 arasında seçenek içermelidir.');
    }
    const options = question.options.map((option) => {
      object(option, 'option');
      return Object.freeze({
        optionId: id(option.optionId, 'optionId'),
        text: text(option.text, 'option.text', 400)
      });
    });
    unique(options.map((option) => option.optionId), 'Seçenek kimlikleri');

    if (!Array.isArray(question.correctOptionIds) || question.correctOptionIds.length === 0) {
      throw new TypeError('correctOptionIds en az bir doğru seçenek içermelidir.');
    }
    const correctOptionIds = question.correctOptionIds.map((optionId) => id(optionId, 'correctOptionId'));
    unique(correctOptionIds, 'Doğru seçenek kimlikleri');
    const optionIds = new Set(options.map((option) => option.optionId));
    if (correctOptionIds.some((optionId) => !optionIds.has(optionId))) {
      throw new TypeError('Doğru seçenekler, soru seçenekleri içinde bulunmalıdır.');
    }
    if (question.type === 'SINGLE_CHOICE' && correctOptionIds.length !== 1) {
      throw new TypeError('SINGLE_CHOICE soruda yalnızca bir doğru seçenek olabilir.');
    }
    if (question.type === 'TRUE_FALSE' &&
        (options.length !== 2 || !optionIds.has('TRUE') || !optionIds.has('FALSE') || correctOptionIds.length !== 1)) {
      throw new TypeError('TRUE_FALSE sorusu TRUE ve FALSE seçeneklerini içermelidir.');
    }

    return Object.freeze({
      questionId,
      type: question.type,
      prompt,
      options: Object.freeze(options),
      correctOptionIds: Object.freeze(correctOptionIds),
      explanation: text(question.explanation, 'explanation', 1200)
    });
  });

  unique(questionIds, 'Soru kimlikleri');
  return Object.freeze({
    assessmentId,
    lessonId,
    passMarkPct,
    questions: Object.freeze(questions),
    usageScope: 'EDUCATIONAL_ASSESSMENT'
  });
}

export function evaluateAcademyAssessment(assessment, answers) {
  assessment = validateAcademyAssessment(assessment);
  object(answers, 'Yanıtlar');
  if (Object.getPrototypeOf(answers) !== Object.prototype && Object.getPrototypeOf(answers) !== null) {
    throw new TypeError('Yanıtlar düz bir nesne olmalıdır.');
  }
  if (Object.keys(answers).length > assessment.questions.length) {
    throw new TypeError('Yanıt nesnesi soru sayısından fazla anahtar içeremez.');
  }
  if (!Array.isArray(assessment.questions) || assessment.usageScope !== 'EDUCATIONAL_ASSESSMENT') {
    throw new TypeError('Geçerli eğitim değerlendirmesi gereklidir.');
  }

  const questionIds = new Set(assessment.questions.map((question) => question.questionId));
  for (const answerId of Object.keys(answers)) {
    if (!questionIds.has(answerId)) throw new TypeError(`Bilinmeyen soru yanıtı: ${answerId}`);
  }

  let correctCount = 0;
  const questionResults = assessment.questions.map((question) => {
    const raw = answers[question.questionId];
    const selected = raw === undefined ? [] : (Array.isArray(raw) ? raw : [raw]);
    if (selected.length > question.options.length || selected.some((item) => typeof item !== 'string' || item.length > 64)) {
      throw new TypeError('Yanıt seçenek sayısı veya kimlik uzunluğu sınırı aşıldı.');
    }
    if (selected.some((item) => typeof item !== 'string')) {
      throw new TypeError('Yanıt seçenekleri metin kimlikleri olmalıdır.');
    }
    unique(selected, 'Yanıt seçenekleri');
    const optionIds = new Set(question.options.map((option) => option.optionId));
    if (selected.some((item) => !optionIds.has(item))) {
      throw new TypeError('Yanıtta bu soruya ait olmayan seçenek bulunuyor.');
    }
    const expected = [...question.correctOptionIds].sort();
    const actual = [...selected].sort();
    const correct = expected.length === actual.length && expected.every((item, index) => item === actual[index]);
    if (correct) correctCount += 1;
    return Object.freeze({
      questionId: question.questionId,
      correct,
      explanation: question.explanation
    });
  });

  const scorePct = Math.round((correctCount / assessment.questions.length) * 10000) / 100;
  return Object.freeze({
    assessmentId: assessment.assessmentId,
    scorePct,
    correctCount,
    questionCount: assessment.questions.length,
    passed: scorePct >= assessment.passMarkPct,
    questionResults: Object.freeze(questionResults),
    usageScope: 'EPHEMERAL_EDUCATIONAL_FEEDBACK'
  });
}
