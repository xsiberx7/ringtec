import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NAV_ITEMS, normalizeRoute, renderNavigation } from '../../../src/app/navigation.js';
import { renderScreen, getFormulaSchema, getFormulaIds } from '../../../src/app/screens.js';

test('mobile app shell exposes the six core educational sections', async () => {
  const html = await readFile(new URL('../../../src/app/index.html', import.meta.url), 'utf8');
  const config = await readFile(new URL('../../../src/app/configuration.js', import.meta.url), 'utf8');
  assert.match(html, /<html lang="tr">/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /id="app-main"/);
  assert.match(html, /class="skip-link" href="#app-main"/);
  assert.match(html, /id="app-version"/);
  assert.match(config, /version: '\d+\.\d+\.\d+-dev'/);
  assert.match(html, /type="module"/);
  assert.deepEqual(NAV_ITEMS.map((item) => item.id), [
    'home', 'calculations', 'academy', 'knowledge', 'teacher', 'chat'
  ]);
});

test('navigation normalizes known and unknown routes safely', () => {
  assert.equal(normalizeRoute('#calculations'), 'calculations');
  assert.equal(normalizeRoute('#/teacher'), 'teacher');
  assert.equal(normalizeRoute('#not-a-page'), 'home');
  assert.match(renderNavigation('home'), /aria-current="page"/);
});

test('screen templates include scope notices and calculator schemas', () => {
  assert.match(renderScreen('home'), /canlı fabrika yönetimi/i);
  assert.match(renderScreen('home'), /stok veya üretim kaydı tutmaz/i);
  assert.match(renderScreen('academy'), /Tekstil Akademisi/);
  assert.match(renderScreen('academy'), /TASLAK/);
  assert.match(renderScreen('academy'), /Tekstil Hesaplamalarına Giriş/);
  assert.match(renderScreen('academy'), /Tekstil makinelerinde bakım ve temizlik eğitimi/);
  assert.match(renderScreen('academy'), /Tekstil laboratuvarı işleyişi ve test prensipleri/);
  assert.match(renderScreen('academy'), /competency-path-form/);
  assert.match(renderScreen('academy'), /YETKİNLİK MATRİSİ/);
  assert.match(renderScreen('knowledge'), /glossary-search/);
  assert.match(renderScreen('knowledge'), /Üniversite ve üretici kaynak adayları/);
  assert.match(renderScreen('knowledge'), /Rieter Manual of Spinning/);
  assert.match(renderScreen('knowledge'), /Ege University Textile Training Facilities/);
  assert.match(renderScreen('knowledge'), /Tekstil terimleri sözlüğü/);
  assert.match(renderScreen('knowledge'), /AI öğretmen kanıtı olarak kullanılmaz/);
  assert.match(renderScreen('knowledge'), /knowledge-source-form/);
  assert.match(renderScreen('knowledge'), /knowledge-claim-form/);
  assert.match(renderScreen('knowledge'), /knowledge-review-form/);
  assert.match(renderScreen('knowledge'), /knowledge-review-claim/);
  assert.match(renderScreen('knowledge'), /bağımsız uzman sertifikası değildir/);
  assert.match(renderScreen('knowledge'), /machine-reference-form/);
  assert.match(renderScreen('knowledge'), /knowledge-export-button/);
  assert.match(renderScreen('knowledge'), /knowledge-clear-button/);
  assert.match(renderScreen('knowledge'), /knowledge-import-file/);
  assert.match(renderScreen('knowledge'), /Makine teknik referans taslağı/);
  assert.match(renderScreen('knowledge'), /Yerel taslak deposu/i);
  assert.match(renderScreen('teacher'), /teacher-query-form/);
  assert.match(renderScreen('teacher'), /Canlı yapay zekâ modeli bağlı değil/i);
  assert.match(renderScreen('teacher'), /SHA-256 yalnızca dosya bütünlüğünü kontrol eder/);
  assert.match(renderScreen('teacher'), /İçe aktarma iki dosya ister: model ve yayıncı imzalı JSON manifest/);
  assert.match(renderScreen('teacher'), /uygulamaya sabitlenmiş yayıncı anahtarıyla imza doğrulanmadan model çalıştırılmaz/);
  assert.match(renderScreen('teacher'), /Model ve imzalı manifesti içe aktar/);
  assert.doesNotMatch(renderScreen('teacher'), /offline-model-sha256/);
  assert.match(renderScreen('teacher'), /offline-ai-load/);
  assert.match(renderScreen('teacher'), /offline-ai-unload/);
  assert.match(renderScreen('teacher'), /offline-ai-prompt/);
  assert.match(renderScreen('teacher'), /maxlength="120"/);
  assert.match(renderScreen('teacher'), /offline-ai-generate/);
  assert.match(renderScreen('teacher'), /Model doğrulanıp belleğe yüklenene kadar çevrimdışı yanıt üretimi kapalıdır/);
  assert.equal(getFormulaSchema('count_conversion').fields[0].name, 'ne');
  assert.equal(getFormulaSchema('unknown_formula'), null);
  assert.equal(getFormulaSchema('fabric_width_conversion_candidate').fields[0].name, 'widthCm');
  assert.equal(getFormulaSchema('elastane_core_candidate').fields.length, 3);
  assert.equal(getFormulaSchema('ring_production_candidate').fields.find((field) => field.name === 'efficiencyPct').max, '100');
  assert.equal(getFormulaSchema('inventory_feasibility_candidate').fields[0].min, '0');
});

test('PWA metadata and responsive styles are present', async () => {
  const manifest = JSON.parse(await readFile(new URL('../../../src/app/manifest.webmanifest', import.meta.url), 'utf8'));
  const css = await readFile(new URL('../../../src/app/styles.css', import.meta.url), 'utf8');
  const serviceWorker = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const academyCatalog = await readFile(new URL('../../../src/app/academy-catalog.js', import.meta.url), 'utf8');
  const competencyCatalog = await readFile(new URL('../../../src/app/competency-catalog.js', import.meta.url), 'utf8');
  const localKnowledgeStore = await readFile(new URL('../../../src/app/local-knowledge-store.js', import.meta.url), 'utf8');
  assert.equal(manifest.short_name, 'BURTEKS AI ONE');
  assert.equal(manifest.lang, 'tr-TR');
  assert.ok(manifest.icons.some((icon) => icon.src === './icon.svg' && icon.sizes === 'any'));
  assert.match(css, /@media \(max-width: 520px\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /focus-visible/);
  assert.match(css, /\.skip-link:focus/);
  assert.match(css, /prefers-contrast: more/);
  assert.match(css, /min-height: 44px/);
  assert.match(main, /register\('\.\.\/service-worker\.js'\)/);
  assert.match(main, /recommendCompetencyLearningPath/);
  assert.match(competencyCatalog, /validateCompetencyFramework/);
  assert.match(main, /bindKnowledgeScreen/);
  assert.match(main, /bindTeacherScreen/);
  assert.match(main, /buildTechnicalTeacherContext/);
  assert.match(main, /searchGlossary/);
  assert.match(main, /bindGlossarySearch/);
  assert.match(localKnowledgeStore, /validateTechnicalClaim/);
  assert.match(localKnowledgeStore, /validateMachineReference/);
  assert.match(main, /addMachineReference/);
  assert.match(main, /searchMachineReferences/);
  assert.match(main, /exportData\(\)/);
  assert.match(main, /importData\(/);
  assert.match(main, /store\.clear\(\)/);
  assert.match(serviceWorker, /\.\/core\/formula-engine\.mjs/);
  assert.match(serviceWorker, /\.\/core\/technical-teacher\.mjs/);
  assert.match(serviceWorker, /\.\/core\/glossary\.mjs/);
  assert.match(serviceWorker, /\.\/app\/glossary-catalog\.js/);
  assert.match(serviceWorker, /cache\.addAll\(APP_FILES\)/);
  assert.match(serviceWorker, /\.\/app\/icon\.svg/);
  const appIcon = await readFile(new URL('../../../src/app/icon.svg', import.meta.url), 'utf8');
  assert.match(appIcon, /<svg/);
  assert.match(appIcon, /viewBox="0 0 512 512"/);
});


test('all exposed calculator schemas have accessible, bounded field definitions', () => {
  const formulaIds = getFormulaIds();
  assert.ok(formulaIds.length >= 9);
  assert.equal(new Set(formulaIds).size, formulaIds.length);

  for (const formulaId of formulaIds) {
    const schema = getFormulaSchema(formulaId);
    assert.ok(schema, `Missing schema for ${formulaId}`);
    assert.ok(schema.title.length > 0);
    assert.ok(schema.description.length > 0);
    assert.ok(schema.fields.length > 0);
    const names = schema.fields.map((field) => field.name);
    assert.equal(new Set(names).size, names.length);
    for (const field of schema.fields) {
      assert.ok(field.label.length > 0);
      assert.ok(Number.isFinite(Number(field.min)));
      if (field.max !== undefined) {
        assert.ok(Number(field.max) >= Number(field.min));
      }
    }
  }

  const calculationScreen = renderScreen('calculations');
  assert.match(calculationScreen, /aria-describedby="formula-description"/);
  assert.match(calculationScreen, /role="status" aria-live="polite" aria-atomic="true"/);
});


test('offline cache includes every local module imported by the app entry point', async () => {
  const { access } = await import('node:fs/promises');
  const { resolve, relative, sep } = await import('node:path');
  const rootPath = new URL('../../../src/', import.meta.url).pathname;
  const serviceWorker = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const cachedPaths = new Set(
    [...serviceWorker.matchAll(/'\.\/(app|core)\/[^']+'/g)].map((match) => match[0].slice(3, -1))
  );
  const visited = new Set();

  async function visit(relativePath) {
    if (visited.has(relativePath)) return;
    visited.add(relativePath);
    const absolutePath = resolve(rootPath, relativePath);
    const source = await readFile(absolutePath, 'utf8');
    for (const match of source.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)) {
      const specifier = match[1];
      if (!specifier.startsWith('.')) continue;
      const target = resolve(absolutePath, '..', specifier);
      await access(target);
      const targetRelative = relative(rootPath, target).split(sep).join('/');
      assert.ok(cachedPaths.has(targetRelative), `Offline cache missing ${targetRelative}`);
      if (/\.(?:js|mjs)$/.test(targetRelative)) await visit(targetRelative);
    }
  }

  await visit('app/main.js');
  assert.ok(visited.has('core/formula-engine.mjs'));
  assert.ok(visited.has('core/technical-teacher.mjs'));
  assert.ok(cachedPaths.has('app/index.html'));
  assert.ok(cachedPaths.has('app/styles.css'));
});


test('textile academy catalog contains a prerequisite-linked textile value-chain draft', async () => {
  const { ACADEMY_COURSES } = await import('../../../src/app/academy-catalog.js');
  const course = ACADEMY_COURSES.find((item) => item.courseId === 'COURSE-TEXTILE-FLOW-01');
  assert.ok(course);
  assert.equal(course.status, 'DRAFT');
  assert.equal(course.category, 'TEXTILE_FUNDAMENTALS');
  assert.equal(course.lessonCount, 4);
  const lessons = course.modules.flatMap((module) => module.lessons);
  assert.equal(new Set(lessons.map((lesson) => lesson.lessonId)).size, lessons.length);
  assert.deepEqual(lessons[3].prerequisiteLessonIds, ['LESSON-TEXTILE-FLOW-03']);
  assert.ok(lessons.every((lesson) => lesson.learningObjectives.length > 0));
  assert.ok(lessons.every((lesson) => lesson.contentBlocks.length > 0));
  assert.ok(lessons.flatMap((lesson) => lesson.contentBlocks)
    .some((block) => block.type === 'CAUTION'));
  assert.match(renderScreen('academy'), /Tekstil Üretim Zincirine Genel Bakış/);
});


test('academy is explanatory and does not expose quizzes or scored assessments', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const screenSource = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  const screen = renderScreen('academy');
  assert.doesNotMatch(screen, /academy-assessment-form|BİLGİ KONTROLÜ|data-assessment-id/);
  assert.doesNotMatch(main, /evaluateAcademyAssessment|ACADEMY_ASSESSMENTS\.find/);
  assert.doesNotMatch(screenSource, /academy-assessment-form/);
});


test('academy course and competency recommendations share valid course identifiers', async () => {
  const { ACADEMY_COURSES } = await import('../../../src/app/academy-catalog.js');
  const { COMPETENCY_FRAMEWORK } = await import('../../../src/app/competency-catalog.js');
  const courseIds = new Set(ACADEMY_COURSES.map((course) => course.courseId));
  const textileCompetency = COMPETENCY_FRAMEWORK.competencies.find((item) => item.competencyId === 'TEXTILE-FLOW');
  assert.ok(textileCompetency);
  assert.ok(textileCompetency.courseIds.includes('COURSE-TEXTILE-FLOW-01'));
  for (const competency of COMPETENCY_FRAMEWORK.competencies) {
    for (const courseId of competency.courseIds) {
      assert.ok(courseIds.has(courseId), 'Competency course missing: ' + courseId);
    }
  }
});


test('competency learning recommendations resolve linked courses to readable titles', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /ACADEMY_COURSES\.find/);
  assert.match(main, /Önerilen eğitim/);
  assert.match(main, /courseTitles\.join\(', '\)/);
});


test('technical teacher evidence view displays claim identity and source publisher', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /item\.claimId/);
  assert.match(main, /item\.subjectType/);
  assert.match(main, /item\.confidence/);
  assert.match(main, /source\.publisher/);
  assert.match(main, /source\.sourceId/);
});


test('textile glossary screen filters by category and renders localized category labels', async () => {
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(screens, /id="glossary-category"/);
  assert.match(screens, /value="CALCULATION">Hesaplama ve birimler/);
  assert.match(main, /entry\.category === categoryInput\.value/);
  assert.match(main, /categoryInput\.addEventListener\('change', renderResults\)/);
  assert.match(main, /Malzemeler ve elyaf/);
});


test('textile glossary announces filtered result count accessibly', async () => {
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.ok(screens.includes('id="glossary-count" class="field-help" role="status" aria-live="polite" aria-atomic="true"'));
  assert.match(main, /count\.textContent = entries\.length \+ ' terim bulundu/);
  assert.match(main, /count\.textContent = 'Arama tamamlanamadı\.'/);
});


test('textile glossary results use Turkish locale alphabetical sorting', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /sortGlossaryEntries\(/);
  assert.match(main, /sortGlossaryEntries } from '..\/core\/glossary\.mjs'/);
  assert.match(main, /Alfabetik sıralı/);
});


test('textile glossary renders review provenance only for reviewed entries', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /entry\.reviewStatus === 'REVIEWED'/);
  assert.match(main, /entry\.reviewedBy/);
  assert.match(main, /entry\.reviewedAt/);
  assert.match(main, /entry\.sourceIds\.join\(', '\)/);
  assert.match(main, /Kaynak incelemesi bekleniyor/);
});


test('textile glossary renders related concept names from validated term IDs', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /entry\.relatedTermIds/);
  assert.match(main, /candidate\.termId === relatedId/);
  assert.match(main, /İlgili terimler:/);
});


test('related glossary terms are actionable keyboard-operable buttons', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../../../src/app/styles.css', import.meta.url), 'utf8');
  assert.match(main, /relatedButton\.type = 'button'/);
  assert.match(main, /relatedButton\.addEventListener\('click'/);
  assert.match(main, /categoryInput\.value = relatedEntry\.category/);
  assert.match(css, /\.glossary-related-button/);
  assert.match(css, /:where\(a, button, input, select, textarea, summary\):focus-visible/);
});


test('glossary result summary distinguishes draft and reviewed terms', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /draftCount = entries\.filter/);
  assert.match(main, /reviewedCount = entries\.length - draftCount/);
  assert.match(main, /' taslak · ' \+ reviewedCount/);
});


test('Textile Academy lessons resolve all linked glossary term IDs', async () => {
  const { ACADEMY_COURSES } = await import('../../../src/app/academy-catalog.js');
  const { TEXTILE_GLOSSARY } = await import('../../../src/app/glossary-catalog.js');
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  const glossaryIds = new Set(TEXTILE_GLOSSARY.entries.map((entry) => entry.termId));
  const course = ACADEMY_COURSES.find((item) => item.courseId === 'COURSE-TEXTILE-FLOW-01');
  assert.ok(course);
  const lessons = course.modules.flatMap((module) => module.lessons);
  assert.equal(lessons.length, 4);
  for (const lesson of lessons) {
    assert.ok(lesson.relatedTermIds?.length, 'Lesson glossary links missing: ' + lesson.lessonId);
    for (const termId of lesson.relatedTermIds) assert.ok(glossaryIds.has(termId));
  }
  assert.match(screens, /İlgili sözlük terimleri/);
  assert.match(screens, /TEXTILE_GLOSSARY\.entries\.find/);
});


test('Academy glossary cross-references visibly retain their DRAFT status', async () => {
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  assert.match(screens, /İlgili sözlük terimleri \(DRAFT\)/);
});


test('Academy glossary links navigate to the matching filtered glossary entry', async () => {
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(screens, /academy-glossary-link/);
  assert.match(screens, /data-glossary-term-id=/);
  assert.match(main, /function bindAcademyGlossaryLinks/);
  assert.match(main, /pendingGlossaryTermId = termId/);
  assert.match(main, /location\.hash = '#knowledge'/);
  assert.match(main, /searchInput\.value = selectedTerm\.term/);
});


test('Academy lesson progress is device-local, reversible and never a performance record', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  const worker = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  assert.match(main, /createAcademyProgressStore\(window\.localStorage, lessonIds\)/);
  assert.match(main, /store\.setCompleted\(id, !current\.has\(id\)\)/);
  assert.match(main, /store\.clear\(\)/);
  assert.match(screens, /data-academy-lesson-id=/);
  assert.match(screens, /çalışan performans kaydı oluşturmaz/);
  assert.match(worker, /academy-progress\.mjs/);
  assert.match(worker, /const CACHE_NAME = 'burteks-ai-shell-v\d+'/);
  assert.match(worker, /\.\/app\/glossary-sources\.js/);
});


test('every Academy lesson exposes exactly one local completion control', async () => {
  const { ACADEMY_COURSES } = await import('../../../src/app/academy-catalog.js');
  const screen = renderScreen('academy');
  const lessonIds = ACADEMY_COURSES.flatMap((course) =>
    course.modules.flatMap((module) => module.lessons.map((lesson) => lesson.lessonId))
  );
  assert.ok(lessonIds.length > 0);
  assert.equal(new Set(lessonIds).size, lessonIds.length);
  for (const id of lessonIds) {
    assert.equal(screen.split('data-academy-lesson-id="' + id + '"').length - 1, 1);
  }
  for (const course of ACADEMY_COURSES) {
    assert.match(screen, new RegExp('data-course-progress="' + course.courseId + '"'));
  }
});

test('Academy course progress bars expose lesson totals and update accessibly', async () => {
  const { ACADEMY_COURSES } = await import('../../../src/app/academy-catalog.js');
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../../../src/app/styles.css', import.meta.url), 'utf8');
  const rendered = renderScreen('academy');

  for (const course of ACADEMY_COURSES) {
    const lessonCount = course.modules.reduce((total, module) => total + module.lessons.length, 0);
    assert.ok(rendered.includes('data-course-progress-bar="' + course.courseId + '"'));
    assert.ok(rendered.includes('max="' + lessonCount + '" value="0"'));
    assert.ok(rendered.includes('aria-label="' + course.title + ': 0 ders tamamlandı"'));
  }

  assert.match(screens, /<progress class="academy-course-progress"/);
  assert.match(main, /progressBar\.max = lessons\.length/);
  assert.match(main, /progressBar\.value = done/);
  assert.match(main, /progressBar\.setAttribute\('aria-label'/);
  assert.match(css, /\.academy-course-progress/);
});


test('Academy progress backup controls expose validated local export and restore', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  const rendered = renderScreen('academy');
  assert.match(screens, /id="academy-progress-backup"/);
  assert.match(screens, /id="academy-progress-export"/);
  assert.match(screens, /id="academy-progress-import"/);
  assert.match(rendered, /İlerleme yedeği \(JSON\)/);
  assert.match(rendered, /Yedeği oluştur/);
  assert.match(rendered, /Yedeği geri yükle/);
  assert.match(main, /store\.exportBackup\(\)/);
  assert.match(main, /store\.importBackup\(backupField\.value\)/);
  assert.match(main, /Yedek doğrulandı ve bu cihazdaki öğrenme ilerlemesi geri yüklendi/);
  assert.match(main, /Yedek geri yüklenemedi; mevcut ilerleme korundu/);
});


test('glossary draft entries display candidate source scope and access limits', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const sources = await readFile(new URL('../../../src/app/glossary-sources.js', import.meta.url), 'utf8');
  assert.match(main, /Kaynak adayları \(henüz incelenmedi\)/);
  assert.match(main, /TEXTILE_GLOSSARY_SOURCES\.find/);
  assert.match(main, /source\.scopeNote/);
  assert.match(main, /source\.accessNote/);
  assert.match(sources, /Yalnızca dokuma kumaşlar için/);
  assert.match(sources, /abonelik gerektirebilir/);
});


test('Academy backup input is bounded, announced and selected for copying', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  assert.match(screens, /id="academy-progress-backup"[^>]*maxlength="65536"/);
  assert.match(screens, /aria-describedby="academy-progress-status"/);
  assert.match(main, /backupField\.focus\(\)/);
  assert.match(main, /backupField\.select\(\)/);
  assert.match(main, /Yedek hazır ve seçildi/);
});


test('Academy backup restore asks before replacing existing local progress', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /window\.confirm\('Bu yedek mevcut ders ilerlemesinin yerine geçecek\. Devam edilsin mi\?'\)/);
  assert.match(main, /Geri yükleme iptal edildi; mevcut ilerleme korundu/);
  assert.match(main, /store\.importBackup\(backupField\.value\)/);
});


test('legacy app-scoped service worker is retired before the parent-scope worker is registered', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const legacyWorker = await readFile(new URL('../../../src/app/service-worker.js', import.meta.url), 'utf8');
  assert.match(main, /getRegistrations\(\)/);
  assert.match(main, /registration\.scope === legacyAppScope/);
  assert.match(main, /registration\.unregister\(\)/);
  assert.match(main, /register\('\.\.\/service-worker\.js'\)/);
  assert.match(legacyWorker, /LEGACY_CACHE_NAME/);
  assert.match(legacyWorker, /self\.registration\.unregister\(\)/);
  assert.match(legacyWorker, /client\.navigate\(client\.url\)/);
  assert.match(legacyWorker, /pathname\.startsWith\(legacyScopePath\)/);
});


test('Academy restore refreshes lesson controls and course progress after persistence', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const restoreStart = main.indexOf('if (importButton && backupField)');
  const restoreEnd = main.indexOf("if (clearButton) {\n    clearButton.addEventListener", restoreStart);
  const restoreHandler = main.slice(restoreStart, restoreEnd);
  assert.ok(restoreHandler.indexOf('store.importBackup(backupField.value)') >= 0);
  assert.ok(restoreHandler.indexOf('store.importBackup(backupField.value)') < restoreHandler.indexOf('renderProgress()'));
  assert.match(main, /const completed = new Set\(store\.load\(\)\.completedLessonIds\)/);
  assert.match(main, /progressBar\.value = done/);
});


test('current PWA worker registration falls back when registration enumeration is unavailable', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /typeof navigator\.serviceWorker\.getRegistrations !== 'function'/);
  assert.match(main, /const registerCurrentWorker = \(\) => navigator\.serviceWorker/);
  assert.match(main, /\.catch\(registerCurrentWorker\)/);
});


test('offline shell precaches every required Academy and technical learning module', async () => {
  const worker = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const gradle = await readFile(new URL('../../../android/app/build.gradle.kts', import.meta.url), 'utf8');
  const requiredAssets = [
    './app/index.html',
    './app/styles.css',
    './app/main.js',
    './app/navigation.js',
    './app/screens.js',
    './app/academy-catalog.js',
    './app/competency-catalog.js',
    './app/glossary-catalog.js',
    './app/glossary-sources.js',
    './app/local-knowledge-store.js',
    './app/configuration.js',
    './app/manifest.webmanifest',
    './app/icon.svg',
    './core/formula-engine.mjs',
    './core/technical-knowledge.mjs',
    './core/technical-teacher.mjs',
    './core/academy.mjs',
    './core/academy-progress.mjs',
    './core/competency.mjs',
    './core/machine-reference.mjs',
    './core/glossary.mjs'
  ];
  for (const asset of requiredAssets) {
    assert.ok(worker.includes(`'${asset}'`), `offline worker must precache ${asset}`);
  }
  const cachedAssets = [...worker.matchAll(/'\.\/(?:app|core)\/[^']+'/g)]
    .map((match) => match[0].slice(1, -1));
  assert.equal(new Set(cachedAssets).size, cachedAssets.length);
  for (const asset of cachedAssets) {
    await readFile(new URL('../../../src/' + asset.slice(2), import.meta.url));
  }
  assert.ok(worker.includes("self.addEventListener('install'"));
  assert.ok(worker.includes("cache.addAll(APP_FILES)"));
  assert.ok(worker.includes("self.skipWaiting()"));
  assert.ok(worker.includes("self.addEventListener('activate'"));
  assert.ok(worker.includes("self.clients.claim()"));
  assert.match(worker, /cached \|\| fetch\(event\.request\)/);
  assert.match(gradle, /from\(rootProject\.projectDir\.parentFile\.resolve\("src\/app"\)\)/);
  assert.match(gradle, /from\(rootProject\.projectDir\.parentFile\.resolve\("src\/core"\)\)/);
  assert.match(gradle, /resolve\("src\/service-worker\.js"\)/);
});


test('core learning screens retain keyboard and reduced-motion accessibility', async () => {
  const styles = await readFile(new URL('../../../src/app/styles.css', import.meta.url), 'utf8');
  const index = await readFile(new URL('../../../src/app/index.html', import.meta.url), 'utf8');
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  assert.match(styles, /:focus-visible/);
  assert.match(styles, /prefers-reduced-motion/);
  assert.match(styles, /\.skip-link:focus/);
  assert.match(index, /class="skip-link"/);
  assert.match(screens, /aria-live="polite"/);
  assert.match(screens, /data-course-progress-bar=/);
});


test('Academy progress read failures do not silently reset data and keep backup recovery available', async () => {
  const progress = await readFile(new URL('../../../src/core/academy-progress.mjs', import.meta.url), 'utf8');
  const progressTests = await readFile(new URL('../../../src/core/academy-progress.test.mjs', import.meta.url), 'utf8');
  const app = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(progress, /Öğrenme ilerlemesi yerel depodan okunamadı; mevcut veri korunuyor/);
  assert.match(progress, /Öğrenme ilerlemesi bozuk veya uyumsuz; mevcut veri korunuyor/);
  assert.match(progressTests, /temporary storage read failure is reported and never overwritten/);
  assert.match(progressTests, /failed Academy backup restore preserves the previous saved progress/);
  assert.match(app, /Geçerli bir yedek dosyasından geri yükleyebilirsiniz/);
  assert.match(app, /Keep import available so a valid backup can repair a corrupt local snapshot/);
  assert.match(app, /for \(const button of lessonButtons\) button\.disabled = false/);
  assert.match(app, /if \(clearButton\) clearButton\.disabled = false/);
  assert.match(app, /if \(exportButton\) exportButton\.disabled = false/);
});


test('local educational draft storage explicitly migrates legacy schema and rejects unknown future versions', async () => {
  const store = await readFile(new URL('../../../src/app/local-knowledge-store.js', import.meta.url), 'utf8');
  const tests = await readFile(new URL('./local-knowledge-store.contract.test.mjs', import.meta.url), 'utf8');
  assert.match(store, /function migrateStoredSnapshot\(input\)/);
  assert.match(store, /input\.schemaVersion === undefined \? 0 : input\.schemaVersion/);
  assert.match(store, /schemaVersion: 1/);
  assert.match(tests, /legacy local draft snapshot without schemaVersion or machineReferences migrates to schema v1/);
  assert.match(tests, /unknown future local draft schema is rejected without replacing the stored snapshot/);
});


test('service worker update cleanup is restricted to the BURTEKS-AI shell cache namespace', async () => {
  const serviceWorker = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  assert.match(serviceWorker, /keys\.filter\(\(key\) => key\.startsWith\('burteks-ai-shell-'\) && key !== CACHE_NAME\)/);
  assert.match(serviceWorker, /\.map\(\(key\) => caches\.delete\(key\)\)/);
  assert.match(serviceWorker, /const CACHE_NAME = 'burteks-ai-shell-v[0-9]+'/);
});


test('service worker install precaches the complete shell before activating the new worker', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const listeners = new Map();
  let cachedAssets = [];
  let skipWaitingCalled = false;
  const self = {
    registration: { scope: 'https://app.example.test/' },
    clients: { claim: async () => {} },
    addEventListener: (name, handler) => listeners.set(name, handler),
    skipWaiting: async () => { skipWaitingCalled = true; }
  };
  const caches = {
    open: async (name) => ({
      addAll: async (assets) => { cachedAssets = [...assets]; }
    }),
    keys: async () => ['burteks-ai-shell-v4', 'burteks-ai-shell-v5', 'burteks-ai-shell-v6', 'burteks-ai-shell-v8', 'burteks-ai-shell-v9', 'other-app-cache'],
    delete: async () => true
  };
  runInNewContext(source, { self, caches, URL, Promise, fetch: async () => ({}) });
  let installPromise;
  listeners.get('install')({ waitUntil: (promise) => { installPromise = promise; } });
  await installPromise;
  assert.ok(cachedAssets.includes('./app/index.html'));
  assert.ok(cachedAssets.includes('./core/academy-progress.mjs'));
  assert.ok(cachedAssets.includes('./app/local-knowledge-store.js'));
  assert.equal(skipWaitingCalled, true);
});

test('service worker activation deletes only prior BURTEKS-AI shell caches and claims clients', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const listeners = new Map();
  const deleted = [];
  let claimCalled = false;
  const self = {
    clients: { claim: async () => { claimCalled = true; } },
    addEventListener: (name, handler) => listeners.set(name, handler),
    skipWaiting: async () => {}
  };
  const caches = {
    keys: async () => [
      'burteks-ai-shell-v4',
      'burteks-ai-shell-v5',
      'burteks-ai-shell-v6',
      'burteks-ai-shell-v7',
      'other-app-cache',
      'user-generated-cache'
    ],
    delete: async (key) => { deleted.push(key); return true; }
  };
  runInNewContext(source, { self, caches, URL, Promise, fetch: async () => ({}) });
  let activatePromise;
  listeners.get('activate')({ waitUntil: (promise) => { activatePromise = promise; } });
  await activatePromise;
  assert.deepEqual(deleted, ['burteks-ai-shell-v4', 'burteks-ai-shell-v5', 'burteks-ai-shell-v6', 'burteks-ai-shell-v7']);
  assert.equal(claimCalled, true);
});


test('failed service worker precache keeps the candidate worker from activating', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const listeners = new Map();
  let skipWaitingCalled = false;
  const self = {
    addEventListener: (name, handler) => listeners.set(name, handler),
    skipWaiting: async () => { skipWaitingCalled = true; }
  };
  const caches = {
    open: async () => ({
      addAll: async () => { throw new Error('simulated offline asset failure'); }
    })
  };
  runInNewContext(source, { self, caches, URL, Promise, fetch: async () => ({}) });
  let installPromise;
  listeners.get('install')({ waitUntil: (promise) => { installPromise = promise; } });
  await assert.rejects(installPromise, /simulated offline asset failure/);
  assert.equal(skipWaitingCalled, false);
});

test('worker update and restart preserve Academy and technical draft storage snapshots', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const storage = new Map([
    ['burteks-ai:academy-progress:v1', JSON.stringify({ schemaVersion: 1, completedLessonIds: ['LESSON-01'] })],
    ['burteks-ai.knowledge.drafts.v1', JSON.stringify({
      schemaVersion: 1,
      sources: [{ sourceId: 'SRC-01', title: 'Textile reference' }],
      claims: [{ claimId: 'CLM-01', reviewStatus: 'UNVERIFIED', sourceIds: ['SRC-01'] }],
      machineReferences: []
    })]
  ]);
  const before = [...storage.entries()];
  const listeners = new Map();
  const deleted = [];
  const self = {
    clients: { claim: async () => {} },
    addEventListener: (name, handler) => listeners.set(name, handler),
    skipWaiting: async () => {}
  };
  const caches = {
    open: async () => ({ addAll: async () => {} }),
    keys: async () => ['burteks-ai-shell-v5', 'burteks-ai-shell-v6', 'burteks-ai-shell-v7', 'unrelated-cache'],
    delete: async (key) => { deleted.push(key); return true; }
  };
  runInNewContext(source, {
    self,
    caches,
    URL,
    Promise,
    fetch: async () => ({}),
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key)
    }
  });

  let installPromise;
  listeners.get('install')({ waitUntil: (promise) => { installPromise = promise; } });
  await installPromise;
  let activatePromise;
  listeners.get('activate')({ waitUntil: (promise) => { activatePromise = promise; } });
  await activatePromise;

  assert.deepEqual(deleted, ['burteks-ai-shell-v5', 'burteks-ai-shell-v6', 'burteks-ai-shell-v7']);
  assert.deepEqual([...storage.entries()], before);
  assert.deepEqual(JSON.parse(storage.get('burteks-ai:academy-progress:v1')).completedLessonIds, ['LESSON-01']);
  assert.deepEqual(JSON.parse(storage.get('burteks-ai.knowledge.drafts.v1')).claims[0].sourceIds, ['SRC-01']);
});


test('service worker serves cached GET assets without a network request', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const cacheName = source.match(/const CACHE_NAME = '([^']+)'/)?.[1];
  assert.ok(cacheName, 'service worker cache name must be declared');
  const listeners = new Map();
  const cachedResponse = { source: 'precache' };
  let networkCalls = 0;
  const self = { addEventListener: (name, handler) => listeners.set(name, handler) };
  const openedCaches = [];
  const caches = {
    match: async () => { throw new Error('global cache lookup must not be used'); },
    open: async (name) => {
      openedCaches.push(name);
      return { match: async (request) => request.url.endsWith('/app/index.html') ? cachedResponse : undefined };
    }
  };
  runInNewContext(source, {
    self, caches, URL, Promise,
    fetch: async () => { networkCalls += 1; return { source: 'network' }; }
  });
  let responsePromise;
  listeners.get('fetch')({
    request: { method: 'GET', url: 'https://app.example.test/app/index.html' },
    respondWith: (promise) => { responsePromise = promise; }
  });
  assert.equal(await responsePromise, cachedResponse);
  assert.equal(networkCalls, 0);
  assert.deepEqual(openedCaches, [cacheName]);
});

test('service worker falls back to network when a GET asset is not cached', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const cacheName = source.match(/const CACHE_NAME = '([^']+)'/)?.[1];
  assert.ok(cacheName, 'service worker cache name must be declared');
  const listeners = new Map();
  const networkResponse = { source: 'network-fallback' };
  let requestedUrl = '';
  const self = { addEventListener: (name, handler) => listeners.set(name, handler) };
  const openedCaches = [];
  const caches = {
    match: async () => { throw new Error('global cache lookup must not be used'); },
    open: async (name) => {
      openedCaches.push(name);
      return { match: async () => undefined };
    }
  };
  runInNewContext(source, {
    self, caches, URL, Promise,
    fetch: async (request) => { requestedUrl = request.url; return networkResponse; }
  });
  let responsePromise;
  const request = { method: 'GET', url: 'https://app.example.test/app/new-asset.js' };
  listeners.get('fetch')({ request, respondWith: (promise) => { responsePromise = promise; } });
  assert.equal(await responsePromise, networkResponse);
  assert.equal(requestedUrl, request.url);
  assert.deepEqual(openedCaches, [cacheName]);
});

test('service worker leaves non-GET requests untouched', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const listeners = new Map();
  let respondWithCalled = false;
  let networkCalls = 0;
  const self = { addEventListener: (name, handler) => listeners.set(name, handler) };
  const caches = { match: async () => undefined };
  runInNewContext(source, {
    self, caches, URL, Promise,
    fetch: async () => { networkCalls += 1; return {}; }
  });
  listeners.get('fetch')({
    request: { method: 'POST', url: 'https://app.example.test/api/example' },
    respondWith: () => { respondWithCalled = true; }
  });
  assert.equal(respondWithCalled, false);
  assert.equal(networkCalls, 0);
});


test('service worker falls back to network when opening the app cache fails', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const listeners = new Map();
  const networkResponse = { source: 'network-after-cache-error' };
  const request = { method: 'GET', url: 'https://app.example.test/app/fallback.js' };
  let networkCalls = 0;
  const self = { addEventListener: (name, handler) => listeners.set(name, handler) };
  const caches = {
    open: async () => { throw new Error('simulated cache storage failure'); }
  };
  runInNewContext(source, {
    self, caches, URL, Promise,
    fetch: async (received) => {
      networkCalls += 1;
      assert.equal(received.url, request.url);
      return networkResponse;
    }
  });
  let responsePromise;
  listeners.get('fetch')({ request, respondWith: (promise) => { responsePromise = promise; } });
  assert.equal(await responsePromise, networkResponse);
  assert.equal(networkCalls, 1);
});


test('service worker falls back to network when matching the app cache fails', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const listeners = new Map();
  const networkResponse = { source: 'network-after-cache-match-error' };
  const request = { method: 'GET', url: 'https://app.example.test/app/match-fallback.js' };
  const self = { addEventListener: (name, handler) => listeners.set(name, handler) };
  const caches = {
    open: async () => ({
      match: async () => { throw new Error('simulated cache match failure'); }
    })
  };
  runInNewContext(source, {
    self, caches, URL, Promise,
    fetch: async (received) => {
      assert.equal(received.url, request.url);
      return networkResponse;
    }
  });
  let responsePromise;
  listeners.get('fetch')({ request, respondWith: (promise) => { responsePromise = promise; } });
  assert.equal(await responsePromise, networkResponse);
});


test('every service worker precache entry resolves to a unique app shell asset', async () => {
  const source = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const declaration = source.match(/const APP_FILES = \[([\s\S]*?)\];/);
  assert.ok(declaration, 'APP_FILES declaration must exist');
  const assets = [...declaration[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
  assert.ok(assets.length > 0, 'app shell precache list must not be empty');
  assert.equal(new Set(assets).size, assets.length, 'precache paths must be unique');
  for (const asset of assets) {
    assert.ok(asset.startsWith('./'), `precache path must be app-relative: ${asset}`);
    assert.equal(asset.includes('..'), false, `precache path must not traverse directories: ${asset}`);
    await readFile(new URL(`../../../src/${asset}`, import.meta.url));
  }
});


test('service worker precache covers the local module dependency graph of the app entry point', async () => {
  const sourceRoot = new URL('../../../src/', import.meta.url);
  const worker = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const declaration = worker.match(/const APP_FILES = \[([\s\S]*?)\];/);
  assert.ok(declaration, 'APP_FILES declaration must exist');
  const assets = new Set([...declaration[1].matchAll(/'([^']+)'/g)].map((match) => match[1]));
  const visited = new Set();
  const pending = [new URL('../../../src/app/main.js', import.meta.url)];

  while (pending.length) {
    const current = pending.pop();
    if (visited.has(current.href)) continue;
    visited.add(current.href);
    const code = await readFile(current, 'utf8');
    const imports = [...code.matchAll(/(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g)];
    for (const match of imports) {
      const specifier = match[1];
      if (!specifier.startsWith('.')) continue;
      const dependency = new URL(specifier, current);
      if (!/\.(?:m?js)$/.test(dependency.pathname)) continue;
      const relativePath = relative(fileURLToPath(sourceRoot), fileURLToPath(dependency)).replaceAll('\\\\', '/');
      const assetPath = `./${relativePath}`;
      assert.ok(assets.has(assetPath), `local app dependency missing from APP_FILES: ${assetPath}`);
      pending.push(dependency);
    }
  }
  assert.ok(visited.size > 1, 'entry point dependency graph must be traversed');
});


test('local HTML entry assets are included in the service worker precache manifest', async () => {
  const html = await readFile(new URL('../../../src/app/index.html', import.meta.url), 'utf8');
  const worker = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const declaration = worker.match(/const APP_FILES = \[([\s\S]*?)\];/);
  assert.ok(declaration, 'APP_FILES declaration must exist');
  const assets = new Set([...declaration[1].matchAll(/'([^']+)'/g)].map((match) => match[1]));
  const localReferences = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((value) => !value.startsWith('#') && !/^[a-z][a-z0-9+.-]*:/i.test(value) && !value.startsWith('//'));
  for (const reference of localReferences) {
    const normalized = `./app/${reference.replace(/^\.\//, '')}`;
    assert.ok(assets.has(normalized), `local HTML asset missing from APP_FILES: ${normalized}`);
  }
});


test('Rendered app screens and navigation stay compatible with a strict no-inline CSP', () => {
  for (const route of ['home', 'calculations', 'academy', 'knowledge', 'teacher']) {
    const screen = renderScreen(route);
    const navigation = renderNavigation(route);
    assert.doesNotMatch(screen, /\son[a-z]+\s*=/i, route + ' screen must not use inline event handlers');
    assert.doesNotMatch(screen, /\sstyle\s*=/i, route + ' screen must not use inline styles');
    assert.doesNotMatch(navigation, /\son[a-z]+\s*=/i, route + ' navigation must not use inline event handlers');
    assert.doesNotMatch(navigation, /\sstyle\s*=/i, route + ' navigation must not use inline styles');
  }
});


test('App shell provides keyboard skip navigation and one current-page marker for each route', async () => {
  const html = await readFile(new URL('../../../src/app/index.html', import.meta.url), 'utf8');
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.ok(html.includes('<a class="skip-link" href="#app-main">'));
  assert.ok(html.includes('<main id="app-main" tabindex="-1"></main>'));
  assert.ok(html.includes('<nav id="app-nav" class="bottom-nav" aria-label="Ana gezinme"></nav>'));
  assert.ok(main.includes("main.focus({ preventScroll: true })"));
  for (const route of ['home', 'calculations', 'academy', 'knowledge', 'teacher']) {
    const navigation = renderNavigation(route);
    assert.equal(navigation.split('aria-current="page"').length - 1, 1);
  }
});


test('knowledge academy and glossary status messages expose atomic status semantics', async () => {
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  assert.ok(screens.includes('id="knowledge-status" class="result-panel" role="status" aria-live="polite" aria-atomic="true"'));
  assert.ok(screens.includes('id="academy-progress-status" role="status" aria-live="polite" aria-atomic="true"'));
  assert.ok(screens.includes('id="glossary-count" class="field-help" role="status" aria-live="polite" aria-atomic="true"'));
});


test('Mobile shell respects display cutouts and safe-area insets on compact devices', async () => {
  const html = await readFile(new URL('../../../src/app/index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../../../src/app/styles.css', import.meta.url), 'utf8');
  assert.ok(html.includes('viewport-fit=cover'));
  assert.ok(css.includes('env(safe-area-inset-bottom)'));
  assert.ok(css.includes('padding: env(safe-area-inset-top) max(20px, env(safe-area-inset-right)) 96px max(20px, env(safe-area-inset-left));'));
  assert.ok(css.includes('@media (max-width: 520px)'));
  assert.ok(css.includes('@media (min-width: 760px)'));
});


test('Responsive app shell preserves safe-area layout in portrait and landscape responsive modes', async () => {
  const css = await readFile(new URL('../../../src/app/styles.css', import.meta.url), 'utf8');
  assert.match(css, /padding: env\(safe-area-inset-top\) max\(20px, env\(safe-area-inset-right\)\) 96px max\(20px, env\(safe-area-inset-left\)\)/);
  assert.match(css, /padding: 8px 10px calc\(8px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(css, /@media \(min-width: 760px\)[\s\S]*?\.bottom-nav \{ position: static/);
  assert.match(css, /@media \(max-width: 520px\)[\s\S]*?\.feature-grid, \.form-grid \{ grid-template-columns: 1fr/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});


test('offline AI trust, compatibility, model repository and runtime modules are precached together', async () => {
  const worker = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  assert.match(worker, /const CACHE_NAME = 'burteks-ai-shell-v\d+'/);
  for (const modulePath of [
    './core/offline-ai-device.mjs',
    './core/offline-ai-runtime.mjs',
    './core/offline-ai-runtime-compatibility.mjs',
    './core/offline-ai-model-manifest.mjs',
    './core/offline-ai-model-repository.mjs'
  ]) {
    assert.ok(worker.includes("'" + modulePath + "'"), 'offline AI module missing from cache: ' + modulePath);
  }
});


test('offline teacher controls require publisher verification and render model output as text', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /publisherVerified = info\.publisherAuthenticityVerified === true/);
  assert.match(main, /buildGroundedTeacherRequest\(context\)/);
  assert.match(main, /validateGroundedTeacherAnswer\(pendingTeacherContext, parsed\)/);
  assert.match(main, /citationDetails/);
  assert.match(main, /source\.title/);
  assert.match(main, /source\.publisher/);
  assert.match(main, /source\.sourceUrl/);
  assert.match(main, /INSUFFICIENT_VERIFIED_EVIDENCE/);
  assert.match(main, /aiGenerateButton\.disabled = !runtimeLoaded \|\| !publisherVerified/);
  assert.match(main, /bridge\.loadModel\(\)/);
  assert.match(main, /bridge\.importModel\(\)/);
  assert.doesNotMatch(main, /modelHashInput/);
  assert.match(main, /window\.AndroidOfflineModel\.generate\(groundedPayload\)/);
  assert.match(main, /AndroidOfflineModel\.unloadModel\(\)/);
  assert.match(main, /burteks-ai-runtime/);
  assert.match(main, /aiOutput\.textContent = validated\.answer/);
  assert.match(main, /runtimeLoading = true/);
  assert.match(main, /runtimeGenerating = true/);
  assert.match(main, /runtimeUnloading = true/);
  assert.match(main, /aiGenerateButton\.disabled = !runtimeLoaded \|\| !publisherVerified \|\| runtimeGenerating/);
});


test('knowledge UI requires explicit local reviewer confirmation and can revoke a review', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const store = await readFile(new URL('../../../src/app/local-knowledge-store.js', import.meta.url), 'utf8');
  assert.match(main, /form\.get\('reviewConfirmed'\) !== 'on'/);
  assert.match(main, /store\.reviewClaim\(/);
  assert.match(main, /store\.revokeClaimReview\(/);
  assert.match(main, /Yerel inceleyen:/);
  assert.match(store, /reviewClaim\(claimId, reviewedBy, reviewedAt\)/);
  assert.match(store, /revokeClaimReview\(claimId\)/);
  assert.match(store, /reviewStatus: 'UNVERIFIED'/);
});


test('machine family education index is rendered with draft source mapping', async () => {
  const { MACHINE_FAMILY_EDUCATION_INDEX } = await import('../../../src/app/machine-family-education-index.js');
  const knowledge = renderScreen('knowledge');
  assert.equal(MACHINE_FAMILY_EDUCATION_INDEX.length, 12);
  assert.match(knowledge, /Makine aileleri — eğitim referans haritası/);
  assert.match(knowledge, /DRAFT/);
  assert.match(knowledge, /RING_SPINNING/);
  assert.match(knowledge, /belirli model, parça, bakım periyodu veya uygulama adımı doğrulanmış sayılmaz/);
});


test('concept learning relationship map links existing machine family entries', async () => {
 const { TEXTILE_LEARNING_RELATIONSHIPS } = await import('../../../src/app/textile-learning-relationships.js');
 const { MACHINE_FAMILY_EDUCATION_INDEX } = await import('../../../src/app/machine-family-education-index.js');
 const ids = new Set(MACHINE_FAMILY_EDUCATION_INDEX.map((item) => item.id));
 assert.ok(TEXTILE_LEARNING_RELATIONSHIPS.length >= 10);
 for (const edge of TEXTILE_LEARNING_RELATIONSHIPS) {
   assert.ok(ids.has(edge.from), 'unknown relationship source: ' + edge.from);
   assert.ok(ids.has(edge.to), 'unknown relationship target: ' + edge.to);
 }
 const knowledge = renderScreen('knowledge');
 assert.match(knowledge, /Öğrenme konuları bağlantı haritası/);
 assert.match(knowledge, /KAVRAMSAL · DRAFT/);
});


test('secure learning chat is routed through a private, authenticated one-to-one workspace', async () => {
  const { renderScreen } = await import('../../../src/app/screens.js');
  const { NAV_ITEMS, normalizeRoute, renderNavigation } = await import('../../../src/app/navigation.js');
  const chat = renderScreen('chat');
  assert.ok(NAV_ITEMS.some((item) => item.id === 'chat'));
  assert.equal(normalizeRoute('#chat'), 'chat');
  assert.match(renderNavigation('chat'), /Sohbet/);
  assert.match(chat, /Yeni hesap oluştur/);
  assert.match(chat, /Kullanıcı adını biliyorsan istek gönder/);
  assert.match(chat, /Engelle/);
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /ChatService\.reportMessage/);
  assert.match(main, /cleanupChatScreen/);
  assert.match(chat, /herkese açık oda/i);
  assert.match(chat, /maxlength="1000"/);
});

test('chat client uses pinned Supabase SDK and never exposes a service role key', async () => {
  const config = await readFile(new URL('../../../src/app/chat-config.js', import.meta.url), 'utf8');
  const service = await readFile(new URL('../../../src/app/chat-service.js', import.meta.url), 'utf8');
  const html = await readFile(new URL('../../../src/app/index.html', import.meta.url), 'utf8');
  assert.match(service, /@supabase\/supabase-js@2\.91\.0/);
  assert.match(service, /config: \{ private: true \}/);
  assert.match(service, /opaque ID; message text is fetched under current RLS rules/);
  assert.match(service, /\.subscribe\(\(status\) => onStatus\(status\)\)/);
  assert.match(config, /sb_publishable_/);
  assert.doesNotMatch(config, /supabasePublishableKey: ['\"](?:sb_secret_|service_role)/);
  assert.match(html, /wss:\/\/\*\.supabase\.co/);
});

test('chat migration enforces accepted contacts, RLS, reporting, blocking, and server rate limits', async () => {
  const sql = await readFile(new URL('../../../supabase/migrations/20261123000100_secure_learning_chat.sql', import.meta.url), 'utf8');
  assert.match(sql, /enable row level security/);
  assert.match(sql, /accept_contact_request/);
  assert.match(sql, /send_contact_request/);
  assert.match(sql, /block_user/);
  assert.match(sql, /report_message/);
  assert.match(sql, />= 8/);
  assert.match(sql, />= 300/);
  assert.match(sql, /realtime\.send/);
  assert.match(sql, /jsonb_build_object\('message_id',new\.id,'conversation_id',new\.conversation_id\)/);
  assert.match(sql, /revoke all on function public\.send_contact_request/);
  assert.doesNotMatch(sql, /grant .*service_role/);
});


test('offline service worker cache manifest points to existing application assets', async () => {
  const worker = await readFile(new URL('../../../src/service-worker.js', import.meta.url), 'utf8');
  const match = worker.match(/const APP_FILES = \[([\s\S]*?)\];/);
  assert.ok(match, 'APP_FILES manifest must be discoverable');
  const paths = [...match[1].matchAll(/['\"]([^'\"]+)['\"]/g)].map((item) => item[1]);
  assert.ok(paths.length > 20, 'offline cache should include the core app');
  for (const asset of paths) {
    const localPath = asset.replace(/^\.\//, '');
    try {
      await readFile(new URL('../../../src/' + localPath, import.meta.url));
    } catch {
      assert.fail('offline cache asset is missing from source tree: ' + asset);
    }
  }
  assert.match(worker, /cache\.addAll\(APP_FILES\)/);
  assert.match(worker, /clients\.claim\(\)/);
});


test('application render path contains defensive screen fallback and retry affordance', async () => {
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  assert.match(main, /if \(!main \|\| !nav\)/);
  assert.match(main, /let route = 'home';[\s\S]*try \{\s*route = normalizeRoute/);
  assert.match(main, /role="alert"/);
  assert.match(main, /Ana sayfaya dön/);
  assert.match(main, /app-render-retry/);
  assert.match(main, /catch \(error\) \{\s*console\.error\('BURTEKS-AI screen render failed:'/);
});


test('navigation routes and screen renderers stay connected to existing binders', async () => {
  const navigation = await readFile(new URL('../../../src/app/navigation.js', import.meta.url), 'utf8');
  const screens = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
  const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');
  const routes = [...navigation.matchAll(/\{ id: '([^']+)'/g)].map((match) => match[1]);
  const screenCases = new Set([...screens.matchAll(/case '([^']+)'/g)].map((match) => match[1]));
  assert.ok(routes.length >= 5);
  for (const route of routes) {
    if (route !== 'home') assert.ok(screenCases.has(route), 'navigation route has no screen renderer: ' + route);
  }
  const binderCalls = [...main.matchAll(/^\s*(bind[A-Z]\w*)\(\);/gm)].map((match) => match[1]);
  const binderDefinitions = new Set([...main.matchAll(/function\s+(bind[A-Z]\w*)\s*\(/g)].map((match) => match[1]));
  for (const binder of binderCalls) {
    assert.ok(binderDefinitions.has(binder), 'screen calls missing binder definition: ' + binder);
  }
  assert.doesNotMatch(main, /bindAcademyAssessment/);
});

test('BURTEKS AI ONE brand and developer attribution are exposed consistently', async () => {
  const html = await readFile(new URL('../../../src/app/index.html', import.meta.url), 'utf8');
  const manifest = JSON.parse(await readFile(new URL('../../../src/app/manifest.webmanifest', import.meta.url), 'utf8'));
  const config = await readFile(new URL('../../../src/app/configuration.js', import.meta.url), 'utf8');
  const androidStrings = await readFile(new URL('../../../android/app/src/main/res/values/strings.xml', import.meta.url), 'utf8');
  const about = renderScreen('about');

  assert.match(html, /<title>BURTEKS AI ONE<\/title>/);
  assert.match(html, /BURTEKS AI ONE/);
  assert.match(html, /href="#about"/);
  assert.equal(manifest.name, 'BURTEKS AI ONE');
  assert.equal(manifest.short_name, 'BURTEKS AI ONE');
  assert.match(config, /name: 'BURTEKS AI ONE'/);
  assert.match(androidStrings, /<string name="app_name">BURTEKS AI ONE<\/string>/);
  assert.equal(normalizeRoute('#about'), 'about');
  assert.match(about, /Abdurrahman Çiftçi/);
  assert.match(about, /© 2026 Abdurrahman Çiftçi/);
  assert.match(about, /Üçüncü taraf markaları/);
  assert.match(about, /Canlı fabrika operasyonlarını/);
});
