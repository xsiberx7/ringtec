const STORAGE_KEY = "ringtex_isletme_makine_takip_v1";
const CONFIG = {
  B3: { name: "B3 İşletmesi (1-33)", halls: [
    { id: "B3_S1", name: "1. Salon (1-11)", start: 1, end: 11, model: "G38" },
    { id: "B3_S2", name: "2. Salon (12-22)", start: 12, end: 22, model: "G38" },
    { id: "B3_S3", name: "3. Salon (23-33)", start: 23, end: 33, model: "K48" }
  ]},
  B2: { name: "B2 İşletmesi (1-20)", halls: [
    { id: "B2_S1", name: "1. Salon (1-10)", start: 1, end: 10, model: "K46" },
    { id: "B2_S2", name: "2. Salon (11-20)", start: 11, end: 20, model: "K46" }
  ]}
};
const FIELDS = [
  ["elyafTuru","Elyaf Türü","text","%100 Pamuk, %100 Viskon, %100 Polyester, Pamuk / Polyester, Pamuk / Viskon, Pamuk / Elastan (Likra), Modal, Tencel"],
  ["karisimYuzdesi","Karışım Yüzdesi (%)","text"],
  ["fitilNe","1. Fitil Ne Numarası","text"],
  ["iplikNe","İplik Ne Numarası","text"],
  ["iplikCesidi","İplik Çeşidi","text","Dokuma, Triko, Penye, Karde, Şantuk, Melanj, Core-Spun (Likralı)"],
  ["fitilTipi","Sabit / Kademeli Fitil","text","Sabit, Kademeli"],
  ["fitilMasura1","Fitil Masura Rengi 1","color"],
  ["fitilMasura2","Fitil Masura Rengi 2","color"],
  ["mansonArka","Manşon Rengi - Arka","color"],
  ["mansonOrta","Manşon Rengi - Orta","color"],
  ["mansonOn","Manşon Rengi - Ön","color"],
  ["bukum","Büküm","text"],
  ["igDonusYonu","İğ Dönüş Yönü","text","Z, S"],
  ["igDevri","İğ Devri","text"],
  ["toplamCekim","Toplam Çekim","text"],
  ["klipsRengi","Klips Rengi","color"],
  ["klipsNo","Klips Numarası","text"],
  ["masuraRengi","Masura Rengi","color"],
  ["masuraBoyu","Masura Boyu","text"],
  ["kompakCesidi","Kompak Çeşidi","text"],
  ["klavuzCesidi","Klavuz Çeşidi","text"],
  ["kopsDolum","Kops Dolum","text"],
  ["bilezikCapi","Bilezik Çapı","text"],
  ["kopcaCesidi","Kopça Çeşidi","text"],
  ["kopcaTarihi","Kopça Takılan Tarih","date"],
  ["konikIsmi","Konik İsmi","text"]
];
const COLORS = {
  "kırmızı":"#dc2626","kirmizi":"#dc2626","yeşil":"#16a34a","yesil":"#16a34a",
  "açık yeşil":"#4ade80","acik yesil":"#4ade80","koyu yeşil":"#14532d","koyu yesil":"#14532d",
  "mavi":"#2563eb","açık mavi":"#38bdf8","acik mavi":"#38bdf8","lacivert":"#1e3a8a",
  "sarı":"#facc15","sari":"#facc15","turuncu":"#f97316","pembe":"#ec4899",
  "açık pembe":"#f9a8d4","acik pembe":"#f9a8d4","mor":"#9333ea","lila":"#c084fc",
  "beyaz":"#fff","siyah":"#09090b","gri":"#64748b","açık gri":"#cbd5e1","acik gri":"#cbd5e1",
  "koyu gri":"#334155","kahverengi":"#78350f","bej":"#e7e5e4","krem":"#fef3c7",
  "bordo":"#881337","turkuaz":"#06b6d4"
};
const DEFAULTS = Object.fromEntries(FIELDS.map(([key])=>[key,""]));
let data = loadData();
let activePlant = "B3";
let activeHallIndex = 0;
let root;

function loadData(){
  try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); return value && typeof value === "object" && !Array.isArray(value) ? value : {}; }
  catch { return {}; }
}
function saveData(){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* cihaz depolama alanı dolu olabilir */ } }
function machineKey(plant,hall,num){ return plant+"_"+hall+"_M"+num; }
function machineData(key){ return {...DEFAULTS,...(data[key] || {})}; }
function esc(value){ return String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function status(date){
  if(!date) return {text:"Tarih girilmedi",days:null,color:"#334155",fg:"#cbd5e1"};
  const start = new Date(date+"T00:00:00");
  if(Number.isNaN(start.getTime())) return {text:"Geçersiz tarih",days:null,color:"#334155",fg:"#fff"};
  const today = new Date(); today.setHours(0,0,0,0);
  const days = Math.floor((today-start)/86400000)+1;
  if(days<1) return {text:"İleri tarih",days,color:"#334155",fg:"#fff"};
  if(days===1) return {text:"1. Gün (İlk Gün - Yeşil)",days,color:"#16a34a",fg:"#fff"};
  if(days<=5) return {text:days+". Gün (4 Günlük Periyot - Pembe)",days,color:"#ec4899",fg:"#fff"};
  if(days<=10) return {text:days+". Gün (2. Beş Gün - Sarı)",days,color:"#facc15",fg:"#0f172a"};
  if(days<=13) return {text:days+". Gün (Son 3 Gün Öncesi - Turuncu)",days,color:"#f97316",fg:"#fff"};
  if(days<=15) return {text:days+". Gün (Son 2 Gün! - Kırmızı)",days,color:"#dc2626",fg:"#fff"};
  return {text:days+". Gün (Süre Doldu / Değişim!)",days,color:"#991b1b",fg:"#fff"};
}
function colorStyle(value){
  const s=String(value||"").trim().toLocaleLowerCase("tr-TR");
  if(COLORS[s]) return COLORS[s];
  return Object.entries(COLORS).find(([name])=>s.includes(name))?.[1] || "";
}
function fieldInput(key,field,value){
  const def=FIELDS.find(x=>x[0]===field);
  const type=def?.[2] || "text";
  const list=def?.[3] ? ' list="tracker-list-'+field+'"' : "";
  const color=type==="color" ? " data-color-input" : "";
  const ph=type==="date" ? "" : ' placeholder="'+esc(def?.[1] || "")+' giriniz"';
  return '<input type="'+(type==="date"?"date":"text")+'" data-field="'+field+'" value="'+esc(value)+'"'+list+color+ph+'>';
}
function datalists(){
  return FIELDS.filter(f=>f[3]).map(f=>'<datalist id="tracker-list-'+f[0]+'">'+f[3].split(", ").map(v=>'<option value="'+esc(v)+'"></option>').join("")+'</datalist>').join("");
}
function render(){
  const hall=CONFIG[activePlant].halls[activeHallIndex];
  const tabs=Object.entries(CONFIG).map(([id,p])=>'<button class="trk-tab '+(id===activePlant?"active":"")+'" data-plant="'+id+'">'+p.name+'</button>').join("");
  const halls=CONFIG[activePlant].halls.map((h,i)=>'<button class="trk-tab '+(i===activeHallIndex?"active":"")+'" data-hall="'+i+'">'+h.name+' ['+h.model+']</button>').join("");
  const cards=[];
  for(let n=hall.start;n<=hall.end;n++){
    const key=machineKey(activePlant,hall.id,n),d=machineData(key),st=status(d.kopcaTarihi);
    const controls=FIELDS.map(f=>'<label class="trk-field"><span>'+f[1]+'</span>'+fieldInput(key,f[0],d[f[0]])+'</label>').join("");
    cards.push('<article class="trk-machine"><button class="trk-machine-head" data-toggle="'+key+'"><strong>Makine '+n+'</strong><span class="trk-pill" style="background:'+st.color+';color:'+st.fg+'">'+(st.days?st.days+". Gün":"Tarih Yok")+'</span><span class="trk-model">Model: '+hall.model+' ▼</span></button><div class="trk-machine-body '+(n===hall.start?"open":"")+'" id="trk-body-'+key+'"><div class="trk-fields">'+controls+'</div><div class="trk-status" id="trk-status-'+key+'" style="background:'+st.color+';color:'+st.fg+'">'+st.text+'</div></div></article>');
  }
  root.innerHTML='<section class="panel tracker-panel"><div class="panel-heading"><div><p class="eyebrow">RINGTEX · MAKİNE TAKİBİ</p><h2>İşletme & Makine Parametre Takip</h2></div></div><div class="tracker-root"><style>'+styles+'</style><div class="trk-tabs">'+tabs+'</div><div class="trk-tabs">'+halls+'</div><div class="trk-actions"><button data-open-all>Açık tüm makineler</button><button data-close-all>Tümünü kapat</button></div><div class="trk-machine-list">'+cards.join("")+'</div><section class="trk-panel"><h3>Veri Yedekleme, Geri Yükleme & PDF İndirme</h3><div class="trk-actions"><button class="trk-export" data-export>Yedek İndir (.json)</button><label class="trk-import">Yedek Yükle (.json)<input type="file" accept=".json,application/json" data-import hidden></label><button class="trk-pdf" data-pdf>PDF İndir / Yazdır</button></div><p>JSON yedeği tüm işletme ve salon makinelerinin kayıtlarını içerir. PDF çıktısı seçili salonun raporunu açar.</p></section><section class="trk-panel"><h3>Canlı Makine Veri Tablosu ('+CONFIG[activePlant].name+' - '+hall.name+')</h3><div class="trk-table-wrap"><table><thead><tr>'+["Makine","Model",...FIELDS.map(f=>f[1])].map(x=>'<th>'+x+'</th>').join("")+'</tr></thead><tbody>'+Array.from({length:hall.end-hall.start+1},(_,i)=>{const n=hall.start+i,d=machineData(machineKey(activePlant,hall.id,n));return '<tr><td>Makine '+n+'</td><td>'+hall.model+'</td>'+FIELDS.map(f=>'<td>'+(d[f[0]]?'<span class="'+(f[2]==="color"?"trk-chip":"")+'" style="'+(f[2]==="color"&&colorStyle(d[f[0]])?'background:'+colorStyle(d[f[0]])+';color:#fff;':'')+'">'+esc(d[f[0]])+'</span>':'-')+'</td>').join("")+'</tr>';}).join("")+'</tbody></table></div></section>'+datalists()+'</div></section>';
  bindEvents();
}
function bindEvents(){
  root.querySelectorAll("[data-plant]").forEach(b=>b.addEventListener("click",()=>{activePlant=b.dataset.plant;activeHallIndex=0;render();}));
  root.querySelectorAll("[data-hall]").forEach(b=>b.addEventListener("click",()=>{activeHallIndex=Number(b.dataset.hall);render();}));
  root.querySelectorAll("[data-toggle]").forEach(b=>b.addEventListener("click",()=>root.querySelector("#trk-body-"+CSS.escape(b.dataset.toggle))?.classList.toggle("open")));
  root.querySelector("[data-open-all]")?.addEventListener("click",()=>root.querySelectorAll(".trk-machine-body").forEach(x=>x.classList.add("open")));
  root.querySelector("[data-close-all]")?.addEventListener("click",()=>root.querySelectorAll(".trk-machine-body").forEach(x=>x.classList.remove("open")));
  root.querySelectorAll("[data-field]").forEach(input=>input.addEventListener(input.type==="date"?"change":"input",()=>{
    const card=input.closest(".trk-machine-body"),key=card?.id.replace("trk-body-","");
    if(!key)return;
    if(!data[key])data[key]=machineData(key);
    data[key][input.dataset.field]=input.value;saveData();
    if(input.hasAttribute("data-color-input")) paintColor(input);
    if(input.dataset.field==="kopcaTarihi"){
      const st=status(input.value),box=root.querySelector("#trk-status-"+CSS.escape(key)),pill=root.querySelector('[data-toggle="'+CSS.escape(key)+'"] .trk-pill');
      if(box){box.textContent=st.text;box.style.background=st.color;box.style.color=st.fg;}
      if(pill){pill.textContent=st.days?st.days+". Gün":"Tarih Yok";pill.style.background=st.color;pillSafe(pill,st.fg);}
    }
    refreshTable();
  }));
  root.querySelectorAll("[data-color-input]").forEach(paintColor);
  root.querySelector("[data-export]")?.addEventListener("click",exportBackup);
  root.querySelector("[data-import]")?.addEventListener("change",importBackup);
  root.querySelector("[data-pdf]")?.addEventListener("click",()=>window.print());
}
function pillSafe(el,color){el.style.color=color;}
function paintColor(input){const c=colorStyle(input.value);input.style.background=c||"#0f172a";input.style.color=c?((["#facc15","#4ade80","#38bdf8","#f9a8d4","#c084fc","#fff","#cbd5e1","#fef3c7","#e7e5e4"].includes(c))?"#0f172a":"#fff"):"#f8fafc";}
function refreshTable(){
  const body=root.querySelector("tbody");if(!body)return;
  const hall=CONFIG[activePlant].halls[activeHallIndex];
  body.innerHTML=Array.from({length:hall.end-hall.start+1},(_,i)=>{const n=hall.start+i,d=machineData(machineKey(activePlant,hall.id,n));return '<tr><td>Makine '+n+'</td><td>'+hall.model+'</td>'+FIELDS.map(f=>'<td>'+(d[f[0]]?'<span class="'+(f[2]==="color"?"trk-chip":"")+'" style="'+(f[2]==="color"&&colorStyle(d[f[0]])?'background:'+colorStyle(d[f[0]])+';color:#fff;':'')+'">'+esc(d[f[0]])+'</span>':'-')+'</td>').join("")+'</tr>';}).join("");
}
function download(name,blob){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exportBackup(){download("ringtex_isletme_makine_yedek_"+new Date().toISOString().slice(0,10)+".json",new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));}
function importBackup(event){
  const file=event.target.files?.[0];if(!file)return;
  const reader=new FileReader();reader.onload=()=>{try{const value=JSON.parse(reader.result);if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Yedek biçimi geçersiz.");data=value;saveData();render();alert("Yedek başarıyla yüklendi.");}catch(e){alert("Yedek yüklenemedi: "+e.message);}finally{event.target.value="";}};reader.readAsText(file);
}
const styles = `
.tracker-root{--trk-bg:var(--surface);--trk-card:var(--surface);--trk-light:var(--soft);--trk-text:var(--ink);--trk-muted:var(--muted);--trk-accent:var(--accent);--trk-border:var(--line);color:var(--ink);background:transparent;padding:0;border-radius:0;font-family:inherit}
.tracker-root *{box-sizing:border-box}.trk-header{text-align:center;padding:12px;background:var(--trk-card);border:1px solid var(--trk-border);border-radius:10px;margin-bottom:10px}.trk-header h2{margin:0;color:var(--trk-accent);font-size:1.15rem}.trk-header p{margin:5px 0 0;color:var(--trk-muted);font-size:.78rem}
.trk-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.trk-tab{flex:1;min-width:115px;padding:10px 8px;border:1px solid var(--trk-border);background:var(--trk-card);color:var(--trk-text);border-radius:8px;font-weight:650;font-size:.82rem}.trk-tab.active{background:var(--trk-accent);color:var(--surface-raised);border-color:var(--trk-accent)}
.trk-actions{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.trk-actions button,.trk-import{flex:1;min-width:125px;padding:10px 9px;border:0;border-radius:7px;background:#64748b;color:white;font-weight:700;text-align:center;font-size:.82rem}.trk-machine-list{display:flex;flex-direction:column;gap:9px;margin:12px 0}.trk-machine{background:var(--trk-card);border:1px solid var(--trk-border);border-radius:10px;overflow:hidden}.trk-machine-head{width:100%;display:flex;align-items:center;gap:7px;padding:12px;background:var(--soft);color:var(--trk-text);border:0;text-align:left}.trk-machine-head strong{font-size:.9rem}.trk-pill{font-size:.7rem;padding:3px 7px;border-radius:999px;font-weight:700}.trk-model{margin-left:auto;color:var(--trk-accent);font-size:.73rem;font-weight:700}.trk-machine-body{display:none;padding:11px;border-top:1px solid var(--trk-border)}.trk-machine-body.open{display:block}.trk-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.trk-field{display:block;min-width:0;font-size:.75rem;color:var(--trk-muted);font-weight:650}.trk-field span{display:block;margin:0 0 4px}.trk-field input{width:100%;min-width:0;padding:9px;border-radius:6px;border:1px solid var(--trk-border);background:var(--surface-raised);color:var(--ink);font-size:.82rem}.trk-field input:focus{outline:1px solid var(--trk-accent)}.trk-status{margin-top:9px;padding:8px;border-radius:6px;text-align:center;font-size:.78rem;font-weight:700}
.trk-panel{margin-top:14px;padding:12px;background:var(--trk-card);border:1px solid var(--trk-border);border-radius:10px}.trk-panel h3{margin:0 0 9px;color:var(--trk-accent);font-size:.95rem}.trk-panel p{color:var(--trk-muted);font-size:.72rem}.trk-export{background:#10b981!important;color:#052e16!important}.trk-import{display:block;background:#f59e0b;color:#451a03;cursor:pointer}.trk-pdf{background:var(--accent)!important;color:#082f49!important}.trk-table-wrap{overflow:auto;max-height:430px;border:1px solid var(--trk-border);border-radius:8px}.trk-table-wrap table{width:max-content;min-width:100%;border-collapse:collapse;font-size:.7rem;white-space:nowrap}.trk-table-wrap th,.trk-table-wrap td{padding:7px;border-bottom:1px solid var(--trk-border);border-right:1px solid var(--line);text-align:left}.trk-table-wrap th{position:sticky;top:0;background:var(--surface-raised);color:var(--trk-accent);z-index:1}.trk-chip{display:inline-block;padding:2px 5px;border-radius:4px;font-weight:700}
@media(max-width:520px){.tracker-root{padding:8px}.trk-fields{grid-template-columns:1fr 1fr}.trk-machine-head{flex-wrap:wrap}.trk-model{font-size:.68rem}}
@media print{body *{visibility:hidden!important}.tracker-root,.tracker-root *{visibility:visible!important}.tracker-root{position:absolute;left:0;top:0;width:100%;background:white!important;color:#111!important}.trk-tabs,.trk-actions,.trk-machine-list{display:none!important}.trk-panel{background:white!important;color:#111!important}.trk-panel h3{color:#111!important}.trk-table-wrap{max-height:none;overflow:visible}.trk-table-wrap th{position:static;background:#ddd;color:#111}.trk-table-wrap th,.trk-table-wrap td{border:1px solid #888;color:#111!important}}
`;
export function renderBusinessMachineTrackerScreen(container){
  root=container;
  render();
}
