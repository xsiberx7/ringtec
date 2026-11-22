import { evaluateFormula } from '../core/formula-engine.mjs';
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
