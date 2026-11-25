const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const read = value => Number(String(value).trim().replace(",", "."));

export function renderRingYarnMassLengthScreen(engine, app) {
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · KOPS KÜTLE / UZUNLUK</p><h2>Net iplik kütlesi ve teorik uzunluk</h2></div><span class="pill">Tex bazlı</span></div>
  <p class="intro">Masura hariç net iplik kütlesi ve iplik numarası (tex) ile teorik iplik uzunluğunu; uzunluk ve tex ile teorik net kütleyi hesaplayın. İki farklı iplik numarasını eşit kütle veya eşit uzunlukta karşılaştırın.</p>
  <div class="grid">
    <form class="panel mass-length-form" data-calc="length">
      <fieldset><legend>1. Net kütleden iplik uzunluğu</legend><label>Net iplik kütlesi (kg)<input name="netYarnMassKg" inputmode="decimal" placeholder="Masura hariç net kg" required></label><label>İplik numarası (tex)<input name="yarnTex" inputmode="decimal" placeholder="Tex" required></label></fieldset>
      <button class="primary" type="submit">Uzunluğu hesapla</button><p class="error" role="alert" hidden></p><div class="results" aria-live="polite" hidden></div>
    </form>
    <form class="panel mass-length-form" data-calc="mass">
      <fieldset><legend>2. İplik uzunluğundan net kütle</legend><label>İplik uzunluğu (m)<input name="yarnLengthM" inputmode="decimal" placeholder="Metre" required></label><label>İplik numarası (tex)<input name="yarnTex" inputmode="decimal" placeholder="Tex" required></label></fieldset>
      <button class="primary" type="submit">Net kütleyi hesapla</button><p class="error" role="alert" hidden></p><div class="results" aria-live="polite" hidden></div>
    </form>
    <form class="panel mass-length-form" data-calc="length-compare">
      <fieldset><legend>3. Eşit net kütlede uzunluk karşılaştırması</legend><label>Ortak net iplik kütlesi (kg)<input name="netYarnMassKg" inputmode="decimal" placeholder="Net kg" required></label><label>A iplik numarası (tex)<input name="yarnTexA" inputmode="decimal" placeholder="A tex" required></label><label>B iplik numarası (tex)<input name="yarnTexB" inputmode="decimal" placeholder="B tex" required></label></fieldset>
      <button class="primary" type="submit">Uzunlukları karşılaştır</button><p class="error" role="alert" hidden></p><div class="results" aria-live="polite" hidden></div>
    </form>
    <form class="panel mass-length-form" data-calc="mass-compare">
      <fieldset><legend>4. Eşit uzunlukta kütle karşılaştırması</legend><label>Ortak iplik uzunluğu (m)<input name="yarnLengthM" inputmode="decimal" placeholder="Metre" required></label><label>A iplik numarası (tex)<input name="yarnTexA" inputmode="decimal" placeholder="A tex" required></label><label>B iplik numarası (tex)<input name="yarnTexB" inputmode="decimal" placeholder="B tex" required></label></fieldset>
      <button class="primary" type="submit">Kütleleri karşılaştır</button><p class="error" role="alert" hidden></p><div class="results" aria-live="polite" hidden></div>
    </form>
  </div>
  <p class="disclaimer">Tex = gram / 1000 metre. Formüller: L (m) = net kg × 1.000.000 / tex; net kg = metre × tex / 1.000.000. Brüt kops ağırlığını doğrudan net kütle alanına girmeyin; önce masura darasını çıkarın. Hesaplar teorik doğrusal yoğunluk eşdeğeridir; sarım yapısı, nem değişimi, kopuş, atık veya makine üretimi tahmini değildir.</p>
</section>`;
  app.querySelectorAll(".mass-length-form").forEach(form => {
    const error = form.querySelector('[role="alert"]');
    const output = form.querySelector(".results");
    form.addEventListener("submit", event => {
      event.preventDefault(); error.hidden = true; output.hidden = true;
      try {
        const input = Object.fromEntries(Object.entries(Object.fromEntries(new FormData(form).entries())).map(([key, value]) => [key, read(value)]));
        const show = (title, rows) => { output.innerHTML = `<h3>${title}</h3><div class="results-grid">${rows.map(([label, value, unit]) => `<article class="metric"><span>${label}</span><strong>${fmt(value)} ${unit}</strong></article>`).join("")}</div>`; output.hidden = false; };
        switch (form.dataset.calc) {
          case "length": show("Teorik iplik uzunluğu", [["Net iplik uzunluğu", engine.run("ring.package.yarn-length-from-net-mass", input).value, "m"]]); break;
          case "mass": show("Teorik net iplik kütlesi", [["Net iplik kütlesi", engine.run("ring.package.net-mass-from-yarn-length", input).value, "kg"]]); break;
          case "length-compare": { const a = engine.run("ring.package.yarn-length-from-net-mass", { netYarnMassKg: input.netYarnMassKg, yarnTex: input.yarnTexA }).value; const b = engine.run("ring.package.yarn-length-from-net-mass", { netYarnMassKg: input.netYarnMassKg, yarnTex: input.yarnTexB }).value; const difference = engine.run("ring.package.compare-lengths-equal-mass", input).value; show("Eşit kütlede uzunluklar", [["A ipliği uzunluğu", a, "m"], ["B ipliği uzunluğu", b, "m"], ["A − B uzunluk farkı", difference, "m"]]); break; }
          case "mass-compare": { const a = engine.run("ring.package.net-mass-from-yarn-length", { yarnLengthM: input.yarnLengthM, yarnTex: input.yarnTexA }).value; const b = engine.run("ring.package.net-mass-from-yarn-length", { yarnLengthM: input.yarnLengthM, yarnTex: input.yarnTexB }).value; const difference = engine.run("ring.package.compare-masses-equal-length", input).value; show("Eşit uzunlukta kütleler", [["A ipliği net kütlesi", a, "kg"], ["B ipliği net kütlesi", b, "kg"], ["A − B kütle farkı", difference, "kg"]]); break; }
        }
      } catch (err) { error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı."; error.hidden = false; }
    });
  });
}
