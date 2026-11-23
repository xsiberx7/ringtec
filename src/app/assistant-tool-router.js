// Stage 540: unified assistant routing registry. This is a local routing layer, not an online AI model.
export const ASSISTANT_TOOLS = Object.freeze([
 {id:'calculations',label:'Teknik hesaplama',description:'İplik, kumaş, gramaj ve birim hesapları',route:'calculations',keywords:['hesap','gramaj','gsm','tex','ne','nm','denye','uzunluk','alan','birim','dönüştür']},
 {id:'academy',label:'Tekstil Akademisi',description:'Dersler, öğrenme hedefleri ve bilgi kontrolleri',route:'academy',keywords:['öğren','ders','akademi','eğitim','kurs','sınav']},
 {id:'knowledge',label:'Teknik bilgi',description:'Sözlük, teknik referanslar ve kaynaklar',route:'knowledge',keywords:['kaynak','referans','sözlük','terim','makine','teknik bilgi']},
 {id:'teacher',label:'Teknik öğretmen',description:'Kanıta dayalı teknik soru araştırması',route:'teacher',keywords:['sor','açıkla','nedir','neden','nasıl','öğretmen','ai']}
]);
export function routeAssistantPrompt(input){
 const query=String(input??'').trim().slice(0,1200);
 if(!query) return {status:'empty'};
 const normalized=query.toLocaleLowerCase('tr-TR');
 const ranked=ASSISTANT_TOOLS.map(tool=>({...tool,score:tool.keywords.reduce((n,k)=>n+(normalized.includes(k)?1:0),0)})).sort((a,b)=>b.score-a.score);
 const match=ranked[0]?.score>0?ranked[0]:ASSISTANT_TOOLS.find(t=>t.id==='teacher');
 return {status:'routed',query,toolId:match.id,route:match.route,label:match.label,description:match.description,confidence:match.score>0?'keyword-match':'fallback'};
}
