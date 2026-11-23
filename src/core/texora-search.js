// Stage 592: deterministic bilingual textile query normalization and expansion.
const GROUPS = [
 {key:'YARN_COUNT',tr:'iplik numarası',en:'yarn count',variants:['numara','count','tex','denye','dtex','nm','ne']},
 {key:'TWIST',tr:'büküm',en:'twist',variants:['twist','tpm','tpi','büküm sayısı']},
 {key:'WEAVING',tr:'dokuma',en:'weaving',variants:['woven','dokuma kumaş','weave']},
 {key:'KNITTING',tr:'örme',en:'knitting',variants:['knit','knitted','örme kumaş','triko']},
 {key:'DYEING',tr:'boyama',en:'dyeing',variants:['dye','dye bath','boya işlemi','染色']},
 {key:'FINISHING',tr:'terbiye',en:'finishing',variants:['finish','finished fabric','apre']},
 {key:'FIBER',tr:'elyaf',en:'fiber',variants:['fibre','filament','lif']},
 {key:'FABRIC_WEIGHT',tr:'kumaş gramajı',en:'fabric weight',variants:['gramaj','gsm','g/m2','g/m²','mass per area','metrekare gramaj']},
 {key:'COLOR_FASTNESS',tr:'renk haslığı',en:'color fastness',variants:['colour fastness','haslık','colorfastness']},
];
const normalizeText = (value) => String(value ?? '').toLocaleLowerCase('tr-TR')
 .normalize('NFKC').replace(/[\\u0300-\\u036f]/g,'')
 .replace(/[’']/g,' ').replace(/[^\\p{L}\\p{N}²]+/gu,' ').trim().replace(/\\s+/g,' ');
export function normalizeTextileQuery(value) { return normalizeText(value); }
export function expandTextileQuery(value) {
 const normalized = normalizeText(value);
 const found = GROUPS.filter(g => [g.tr,g.en,...g.variants].some(term => normalized.includes(normalizeText(term))));
 const terms = [...new Set([normalized,...found.flatMap(g=>[g.tr,g.en,...g.variants].map(normalizeText))])];
 return {normalized, groups:found.map(g=>g.key), terms};
}
export function getTextileTermGroups() { return GROUPS.map(({key,tr,en})=>({key,tr,en})); }
