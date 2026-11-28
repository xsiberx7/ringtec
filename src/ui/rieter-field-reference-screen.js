import { RIETER_FIELD_REFERENCE_01, compareFieldMachineReference } from "../core/field-machine-reference.js";

const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 }).format(value);

export function renderRieterFieldReferenceScreen(app) {
  if (!app) throw new Error("Rieter saha referansı ekranı için uygulama alanı bulunamadı.");
  const original = RIETER_FIELD_REFERENCE_01;
  const rows = original.values.map(item => `
    <tr>
      <th scope="row">${esc(item.label)}</th>
      <td><label class="sr-only" for="ref-${esc(item.key)}">${esc(item.label)} referans değeri</label>
        <input id="ref-${esc(item.key)}" name="ref-${esc(item.key)}" value="${esc(item.value)}" inputmode="${typeof item.value === "number" ? "decimal" : "text"}" required></td>
      <td>${esc(item.unit || "—")}</td>
      <td><label class="sr-only" for="actual-${esc(item.key)}">${esc(item.label)} RINGTEX hesaplanan değeri</label>
        <input id="actual-${esc(item.key)}" name="actual-${esc(item.key)}" placeholder="Karşılaştırma için girin" inputmode="${typeof item.value === "number" ? "decimal" : "text"}"></td>
      <td id="result-${esc(item.key)}">—</td>
    </tr>`).join("");
  app.innerHTML = `<section class="panel">
    <div class="panel-heading"><div><p class="eyebrow">RIETER · SAHA REFERANSI</p><h2>Saha makinesi referansı 01</h2></div><span class="pill">Fotoğraftan aktarıldı</span></div>
    <p class="intro">Makine ekranındaki değerleri düzenleyin; RINGTEX'ten aldığınız hesaplanan değerleri yan sütuna girerek farkları görün. Profil yalnızca bu fotoğraftaki makineyi temsil eder.</p>
    <section class="subpanel"><h3>Kaynak ve doğrulama durumu</h3>
      <p><strong>Kaynak:</strong> ${esc(original.sourceDescription)}</p>
      <p><strong>Makine modeli:</strong> ${esc(original.modelStatus)}</p>
      <p class="hint">Bu kayıt üretici kataloğu değildir. Değerler genel Rieter limitleri, varsayılan ayarlar veya çalışma önerileri olarak kullanılmaz.</p>
    </section>
    <form id="rieter-field-reference-form">
      <div class="table-wrap"><table><thead><tr><th>Parametre</th><th>Referans değeri (düzenlenebilir)</th><th>Birim</th><th>Hesaplanan değer</th><th>Fark</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="form-actions"><button class="primary" type="submit">Değerleri karşılaştır</button><button class="secondary" type="reset" id="reset-rieter-reference">Fotoğraf değerlerine dön</button></div>
      <p id="rieter-reference-error" class="error" role="alert" hidden></p>
      <p id="rieter-reference-summary" class="hint" aria-live="polite">Karşılaştırma için hesaplanan değerleri girip düğmeye basın. Boş bırakılan satırlar karşılaştırılmaz.</p>
    </form>
    <section class="subpanel"><h3>Teknik doğrulama notları</h3><ul>${original.limitations.map(note => `<li>${esc(note)}</li>`).join("")}</ul></section>
  </section>`;

  const form = app.querySelector("#rieter-field-reference-form");
  const error = app.querySelector("#rieter-reference-error");
  const summary = app.querySelector("#rieter-reference-summary");
  form.addEventListener("submit", event => {
    event.preventDefault();
    error.hidden = true;
    try {
      const currentValues = original.values.map(item => {
        const raw = String(form.elements["ref-" + item.key].value).trim();
        if (typeof item.value === "string") return { ...item, value: raw.toUpperCase() };
        const value = Number(raw.replace(",", "."));
        if (!Number.isFinite(value)) throw new Error(item.label + " referans değeri geçerli bir sayı olmalıdır.");
        return { ...item, value };
      });
      const actuals = Object.fromEntries(original.values.map(item => [item.key, form.elements["actual-" + item.key].value]));
      const results = compareFieldMachineReference(currentValues, actuals);
      let compared = 0, matches = 0, different = 0;
      for (const result of results) {
        const cell = form.querySelector("#result-" + result.key);
        if (result.status === "not-entered") { cell.textContent = "—"; continue; }
        compared++;
        if (result.status === "match") { matches++; cell.textContent = "Aynı"; continue; }
        if (result.status === "different") { different++; cell.textContent = "Farklı"; continue; }
        const sign = result.difference > 0 ? "+" : "";
        cell.textContent = sign + fmt(result.difference) + (result.differencePercent === null ? "" : " (" + sign + fmt(result.differencePercent) + "%)");
        if (Math.abs(result.difference) < 1e-9) matches++; else different++;
      }
      summary.textContent = compared
        ? compared + " parametre karşılaştırıldı: " + matches + " aynı, " + different + " farklı. Sayısal fark, hesaplanan değer eksi referans değeridir."
        : "Henüz karşılaştırılan değer yok. Hesaplanan değer sütununa en az bir sonuç girin.";
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Karşılaştırma yapılamadı.";
      error.hidden = false;
    }
  });
  form.addEventListener("reset", () => {
    for (const item of original.values) form.querySelector("#result-" + item.key).textContent = "—";
    summary.textContent = "Fotoğraftaki başlangıç değerleri geri yüklendi. Karşılaştırma için hesaplanan değerleri yeniden girin.";
    error.hidden = true;
  });
}
