import { evaluateFormula } from '../core/formula-engine.mjs';
import { evaluateAcademyAssessment } from '../core/academy.mjs';
import { recommendCompetencyLearningPath } from '../core/competency.mjs';
import { ACADEMY_ASSESSMENTS } from './academy-catalog.js';
import { COMPETENCY_FRAMEWORK } from './competency-catalog.js';
import { APP_CONFIG } from './configuration.js';
import { NAV_ITEMS, normalizeRoute, renderNavigation } from './navigation.js';
import { getFormulaSchema, renderScreen } from './screens.js';

const main = document.querySelector('#app-main');
const nav = document.querySelector('#app-nav');

function render() {
  const route = normalizeRoute(location.hash || `#${APP_CONFIG.defaultRoute}`);
  main.innerHTML = renderScreen(route);
  nav.innerHTML = renderNavigation(route);
  main.focus({ preventScroll: true });
  if (route === 'calculations') bindCalculator();
  if (route === 'academy') {
    bindAcademyAssessment();
    bindCompetencyPath();
  }
}

function bindAcademyAssessment() {
  const form = document.querySelector('#academy-assessment-form');
  const output = document.querySelector('#academy-assessment-result');
  if (!form || !output) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const answers = {};
    for (const question of ACADEMY_ASSESSMENTS[0].questions) {
      const selected = form.querySelector(`input[name="${question.questionId}"]:checked`);
      if (selected) answers[question.questionId] = selected.value;
    }

    try {
      const result = evaluateAcademyAssessment(ACADEMY_ASSESSMENTS[0], answers);
      output.replaceChildren();
      const heading = document.createElement('strong');
      heading.textContent = `Sonuç: %${result.scorePct} · ${result.passed ? 'Başarılı' : 'Tekrar inceleyin'}`;
      output.append(heading);
      const list = document.createElement('ul');
      for (const item of result.questionResults) {
        const line = document.createElement('li');
        line.textContent = `${item.correct ? 'Doğru' : 'Tekrar çalışın'}: ${item.explanation}`;
        list.append(line);
      }
      output.append(list);
    } catch (error) {
      output.textContent = error instanceof Error ? error.message : 'Değerlendirme yapılamadı.';
    }
  });
}

function bindCompetencyPath() {
  const form = document.querySelector('#competency-path-form');
  const output = document.querySelector('#competency-path-result');
  if (!form || !output) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const currentLevels = {};
    for (const competency of COMPETENCY_FRAMEWORK.competencies) {
      const field = form.querySelector(`[name="${competency.competencyId}"]`);
      currentLevels[competency.competencyId] = Number(field.value);
    }
    const targetLevel = Number(form.querySelector('[name="targetLevel"]').value);

    try {
      const recommendations = recommendCompetencyLearningPath(
        COMPETENCY_FRAMEWORK,
        currentLevels,
        targetLevel
      );
      output.replaceChildren();
      if (recommendations.length === 0) {
        output.textContent = 'Seçilen hedef seviyeye göre ek öğrenme önerisi bulunmuyor.';
        return;
      }
      const list = document.createElement('ul');
      for (const item of recommendations) {
        const line = document.createElement('li');
        line.textContent = `${item.title}: seviye ${item.currentLevel} → ${item.targetLevel}. ${item.targetDescriptor}`;
        list.append(line);
      }
      output.append(list);
    } catch (error) {
      output.textContent = error instanceof Error ? error.message : 'Öğrenme önerisi oluşturulamadı.';
    }
  });
}

function bindCalculator() {
  const select = document.querySelector('#formula-select');
  const form = document.querySelector('#formula-form');
  const description = document.querySelector('#formula-description');
  const result = document.querySelector('#formula-result');

  select.addEventListener('change', () => {
    const schema = getFormulaSchema(select.value);
    description.textContent = schema.description;
    form.innerHTML = `${schema.fields.map((field) => `
      <label class="field-label">${field.label}
        <input class="control" type="number" name="${field.name}" min="${field.min}" ${field.max ? "max=\"" + field.max + "\"" : ""} step="${field.step}" required inputmode="decimal">
      </label>`).join('')}
      <button class="primary-button" type="submit">Hesapla</button>`;
    result.textContent = 'Yeni hesaplama için değerleri girin.';
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = Object.fromEntries([...form.querySelectorAll('input[name]')].map((field) => [field.name, Number(field.value)]));
    try {
      const output = evaluateFormula(select.value, input);
      result.innerHTML = `<strong>Teorik sonuç</strong><pre></pre><p class="result-status">${output.status}</p><ul>${output.warnings.map((warning) => `<li>${warning}</li>`).join('')}</ul>`;
      result.querySelector('pre').textContent = JSON.stringify(output.outputs, null, 2);
    } catch (error) {
      result.textContent = error instanceof Error ? error.message : 'Hesaplama yapılamadı.';
    }
  });
}

window.addEventListener('hashchange', render);
render();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('../service-worker.js').catch(() => {});
  });
}

export { NAV_ITEMS };
