const COMPETENCY_DOMAINS = new Set([
  'TEXTILE_FUNDAMENTALS',
  'FIBERS_AND_MATERIALS',
  'SPINNING',
  'WEAVING',
  'KNITTING',
  'DYEING_FINISHING',
  'QUALITY_TESTING',
  'TEXTILE_CALCULATIONS',
  'MACHINERY_REFERENCE',
  'TECHNICAL_SAFETY'
]);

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

export function validateCompetencyFramework(input) {
  object(input, 'Yetkinlik çerçevesi');
  const frameworkId = id(input.frameworkId, 'frameworkId');
  const version = text(input.version, 'version', 40);
  if (!Array.isArray(input.competencies) || input.competencies.length === 0 || input.competencies.length > 200) {
    throw new TypeError('Yetkinlik çerçevesi 1 ile 200 arasında yetkinlik içermelidir.');
  }

  const competencyIds = [];
  const competencies = input.competencies.map((item) => {
    object(item, 'competency');
    const competencyId = id(item.competencyId, 'competencyId');
    competencyIds.push(competencyId);
    if (!COMPETENCY_DOMAINS.has(item.domain)) throw new TypeError('Yetkinlik alanı desteklenmiyor.');
    if (!Array.isArray(item.levels) || item.levels.length !== 5) {
      throw new TypeError('Her yetkinlik beş seviyeli açıklama içermelidir.');
    }
    const levels = item.levels.map((level) => {
      object(level, 'level');
      if (!Number.isInteger(level.level) || level.level < 1 || level.level > 5) {
        throw new TypeError('Yetkinlik seviyesi 1 ile 5 arasında olmalıdır.');
      }
      return Object.freeze({
        level: level.level,
        descriptor: text(level.descriptor, 'level.descriptor', 500)
      });
    });
    if (new Set(levels.map((level) => level.level)).size !== 5 ||
        levels.map((level) => level.level).sort().some((value, index) => value !== index + 1)) {
      throw new TypeError('Yetkinlik seviyeleri 1, 2, 3, 4 ve 5 değerlerini birer kez içermelidir.');
    }
    const courseIds = item.courseIds ?? [];
    if (!Array.isArray(courseIds)) throw new TypeError('courseIds bir dizi olmalıdır.');
    const normalizedCourseIds = courseIds.map((courseId) => id(courseId, 'courseId'));
    if (new Set(normalizedCourseIds).size !== normalizedCourseIds.length) {
      throw new TypeError('courseIds tekrar eden kimlik içeremez.');
    }

    return Object.freeze({
      competencyId,
      domain: item.domain,
      title: text(item.title, 'competency.title', 180),
      description: text(item.description, 'competency.description', 1000),
      levels: Object.freeze(levels),
      courseIds: Object.freeze(normalizedCourseIds)
    });
  });

  if (new Set(competencyIds).size !== competencyIds.length) {
    throw new TypeError('Yetkinlik kimlikleri benzersiz olmalıdır.');
  }

  return Object.freeze({
    frameworkId,
    version,
    competencies: Object.freeze(competencies),
    usageScope: 'EDUCATIONAL_COMPETENCY_FRAMEWORK'
  });
}

export function recommendCompetencyLearningPath(framework, currentLevels = {}, targetLevel = 3) {
  object(framework, 'Yetkinlik çerçevesi');
  object(currentLevels, 'Mevcut seviyeler');
  if (framework.usageScope !== 'EDUCATIONAL_COMPETENCY_FRAMEWORK' ||
      !Array.isArray(framework.competencies)) {
    throw new TypeError('Geçerli yetkinlik çerçevesi gereklidir.');
  }
  if (!Number.isInteger(targetLevel) || targetLevel < 1 || targetLevel > 5) {
    throw new TypeError('Hedef seviye 1 ile 5 arasında olmalıdır.');
  }

  const competencyMap = new Map(framework.competencies.map((item) => [item.competencyId, item]));
  for (const [competencyId, level] of Object.entries(currentLevels)) {
    if (!competencyMap.has(competencyId)) throw new TypeError(`Bilinmeyen yetkinlik: ${competencyId}`);
    if (!Number.isInteger(level) || level < 0 || level > 5) {
      throw new TypeError('Mevcut seviye 0 ile 5 arasında tam sayı olmalıdır.');
    }
  }

  return Object.freeze(framework.competencies
    .map((competency) => {
      const currentLevel = currentLevels[competency.competencyId] ?? 0;
      const gap = Math.max(0, targetLevel - currentLevel);
      return Object.freeze({
        competencyId: competency.competencyId,
        title: competency.title,
        currentLevel,
        targetLevel,
        gap,
        targetDescriptor: competency.levels.find((item) => item.level === targetLevel).descriptor,
        suggestedCourseIds: competency.courseIds
      });
    })
    .filter((item) => item.gap > 0)
    .sort((a, b) => b.gap - a.gap || a.competencyId.localeCompare(b.competencyId)));
}
