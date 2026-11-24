export function validateAcademyGlossaryLinks(courses, glossary) {
  if (!Array.isArray(courses) || !glossary || !Array.isArray(glossary.entries)) {
    throw new TypeError('Akademi ve sözlük katalogları gereklidir.');
  }
  const known = new Set(glossary.entries.map(entry => entry.termId));
  const missing = [];
  for (const course of courses) for (const module of course.modules ?? []) for (const lesson of module.lessons ?? []) for (const termId of lesson.relatedTermIds ?? []) {
    if (!known.has(termId)) missing.push({ courseId: course.courseId, lessonId: lesson.lessonId, termId });
  }
  if (missing.length) throw new TypeError('Akademi sözlük bağlantısı bulunamadı: ' + missing.map(item => item.termId).join(', '));
  return true;
}
