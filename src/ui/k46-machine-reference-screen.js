import { getRieterCompactRingMachineReference } from "../core/rieter-machine-reference-catalog.js";
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
export function renderK46MachineReferenceScreen(app) {
  if (!app) throw new Error("K 46 teknik referans ekranı için uygulama alanı bulunamadı.");
  const model = getRieterCompactRingMachineReference("K46");
  if (!model) throw new Error("K 46 teknik referansı katalogda bulunamadı.");
  const catalog = model.sourceRecords.find(source => source.id === "k46-catalog");
  const specs = catalog.specifications.map(item => `<tr><th>${escapeHtml(item.key)}</th><td>${escapeHtml(item.value)} ${escapeHtml(item.unit || "")}</td><td>${escapeHtml(item.qualification || "Katalog kaydı")}</td></tr>`).join("");
  const sources = model.sourceRecords.map(source => `<li><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)}</a><p class="hint">${escapeHtml(source.authorityNote || source.evidenceScope || "Üretici kaynak kaydı; kapsamı kaynak açıklamasına göre değerlendirilmelidir.")}</p></li>`).join("");
  app.innerHTML = `<section class="panel"><div class="panel-heading"><div><p class="eyebrow">RIETER · KOMPAKT RİNG EĞİRME</p><h2>K 46 teknik referansı</h2></div><span class="pill">Kısmi doğrulama</span></div>
  <p class="intro">K 46 makine modeli RINGTEX teknik kataloğuna eklidir. Bu ekran, bulunan kaynakları ve kaynakların doğrulama sınırlarını gösterir.</p>
  <section class="subpanel"><h3>Katalogda bulunan teknik veriler</h3><div class="table-wrap"><table><thead><tr><th>Özellik</th><th>Kaydedilen değer</th><th>Kaynak notu</th></tr></thead><tbody>${specs}</tbody></table></div>
  <p class="disclaimer">Bu değerler Rieter markalı, üçüncü taraf bir platformda barındırılan katalog kaydından alınmıştır. Orijinal K 46 makine broşürü ve seri numarasına özel dokümanla henüz doğrulanmadığından makine limiti, varsayılan ayar veya üretim önerisi olarak kullanılamaz.</p></section>
  <section class="subpanel"><h3>Üretici kaynaklarından doğrulanabilenler</h3><ul><li>Rieter bakım paketleri dokümanında K 46, kompakt eğirme makinesi ailesinde listelenir.</li><li>Rieter'ın 2025 vaka çalışması, belirli bir işletmede sekiz K 46 makinesi bulunduğunu ve Ne 40 penye pamuk örneğinde kısa balon yükseltmesi sonrası 21.800'den 22.300 dev/dak'ya geçildiğini bildirir. Bu müşteri örneği makinenin anma devri değildir.</li><li>Rieter HPS 25 iğ broşüründe K 46 uyumlu model olarak listelenir; bu, belirli makineye HPS 25 takılı olduğunu veya makinenin 25.000 dev/dak'da çalıştırılabileceğini kanıtlamaz.</li></ul></section>
  <section class="subpanel"><h3>Kaynaklar</h3><ul>${sources}</ul></section>
  <p class="disclaimer">K 46 için bu aşamada ayrı makine uzunluğu/kapasite hesaplayıcısı açılmadı. İğ sayısı, iğ aralığı, makine uzunluğu, çekim aralığı ve kurulu opsiyonlar yeterli birincil teknik dokümanla doğrulanmadan hesaplama motoruna limit olarak eklenmeyecektir. Genel iplik, büküm ve çekim hesapları makine seçimine bağlı olmadan kullanılabilir.</p></section>`;
}