const routes=[
 {id:"count",label:"İplik numarası",keywords:["ne","nm","tex","dtex","numara","iplik numarası"]},
 {id:"draft",label:"Çekim ve silindir",keywords:["çekim","silindir","koparma","ana çekim","draft"]},
 {id:"twist",label:"Büküm ve devir",keywords:["büküm","tpm","rpm","devir","büküm katsayısı"]},
 {id:"production",label:"Üretim hesabı",keywords:["üretim","kg/saat","kapasite","verim"]},
 {id:"roving-calculations",label:"Fitil hesapları",keywords:["fitil","roving"]},
 {id:"kops-center",label:"Kops hesapları",keywords:["kops","bobin","masura"]},
 {id:"quality",label:"Kalite hesapları",keywords:["kalite","cv","u%","düzgünsüzlük"]}
];
export function resolveQuestionRoute(question){
 const q=String(question??"").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const scored=routes.map(route=>({route,score:route.keywords.reduce((n,k)=>n+(q.includes(k.normalize("NFD").replace(/[\u0300-\u036f]/g,""))?1:0),0)})).sort((a,b)=>b.score-a.score);
 return scored[0]?.score?scored[0].route.id:null;
}
export function renderQuestionCenterScreen(engine,app,{openPanel}={}){
 app.innerHTML=`
 <section class="panel question-center">
 <div class="panel-heading"><div><p class="eyebrow">RINGTEX · ANA MERKEZ</p><h2>Tekstil Teknik Soru Merkezi</h2></div><span class="pill">Merkezi giriş</span></div>
 <p class="intro">Teknik sorunuzu yazın veya konu seçin. İlgili RINGTEX hesaplama ekranına doğrudan geçebilirsiniz.</p>
 <form id="technical-question-form" novalidate>
 <label for="technical-question">Teknik sorunuzu yazın</label>
 <textarea id="technical-question" name="question" rows="4" placeholder="Örnek: 30 Ne iplik ve 0,80 Ne fitil için gerekli toplam çekim kaçtır?"></textarea>
 <button class="primary" type="submit">Soruyu değerlendir</button>
 </form>
 <p id="question-route-result" class="notice" role="status" hidden></p>
 <div class="subpanel"><h3>Hızlı konu seçimi</h3><div class="question-topic-grid">
 <button type="button" data-open-panel="count"><strong>İplik numarası</strong><span>Ne · Nm · tex · dtex</span></button>
 <button type="button" data-open-panel="draft"><strong>Çekim ve silindir</strong><span>Ön · ana · toplam çekim</span></button>
 <button type="button" data-open-panel="twist"><strong>Büküm ve devir</strong><span>TPM · RPM · hız</span></button>
 <button type="button" data-open-panel="production"><strong>Üretim hesabı</strong><span>Teorik kapasite · verim</span></button>
 <button type="button" data-open-panel="roving-calculations"><strong>Fitil hesapları</strong><span>Fitil numarası ve tüketim</span></button>
 <button type="button" data-open-panel="kops-center"><strong>Kops merkezi</strong><span>Bobin ve kops hesapları</span></button>
 <button type="button" data-open-panel="quality"><strong>Kalite hesapları</strong><span>Ölçüm ve kalite göstergeleri</span></button>
 </div></div>
 <div class="notice question-capability"><strong>Yanıt sistemi hakkında</strong><br>Bu ekran şu anda sorunun konusunu belirleyip ilgili hesaplama aracına yönlendirir. Serbest metinli yapay zekâ yanıt servisi henüz bağlı değildir; bu nedenle doğrulanmamış teknik cevap üretmez. Sayısal sonuçlar mevcut RINGTEX hesaplama motorundan alınır.</div>
 </section>`;
 const form=app.querySelector("#technical-question-form"),input=app.querySelector("#technical-question"),result=app.querySelector("#question-route-result");
 form.addEventListener("submit",event=>{event.preventDefault();const question=input.value.trim();if(!question){result.textContent="Lütfen önce teknik sorunuzu yazın.";result.hidden=false;return;}const route=resolveQuestionRoute(question);if(route){const target=routes.find(x=>x.id===route);result.textContent="Sorunuzun konusu: "+target.label+". İlgili hesaplama ekranına yönlendiriliyorsunuz.";result.hidden=false;openPanel?.(route);}else{result.textContent="Sorunuz kaydedilmedi. Konu henüz eşleştirilemedi. Yukarıdaki konu başlıklarından birini seçebilirsiniz. Serbest metinli yapay zekâ cevap servisi henüz bağlı değil.";result.hidden=false;}});
 app.querySelectorAll("[data-open-panel]").forEach(button=>button.addEventListener("click",()=>openPanel?.(button.dataset.openPanel)));
}
