import { evaluateFormula } from '../core/formula-engine.mjs';
import { routeAssistantPrompt } from './assistant-tool-router.js';
import { TEXTILE_GLOSSARY } from './glossary-catalog.js';
const fmt=v=>Number(v.toFixed(5)).toLocaleString('tr-TR');
export function processAssistantMessage(raw){
 const text=String(raw??'').trim(),q=text.toLocaleLowerCase('tr-TR');if(!text)return {type:'empty',text:''};
 const route=routeAssistantPrompt(text);
 const ne=q.match(/\b(\d+(?:[.,]\d+)?)\s*ne\b/i);
 const tex=q.match(/\b(\d+(?:[.,]\d+)?)\s*tex\b/i);
 const width=q.match(/\b(\d+(?:[.,]\d+)?)\s*cm\b/i);
 const kg=q.match(/\b(\d+(?:[.,]\d+)?)\s*kg\b/i);
 const gsm=q.match(/\b(\d+(?:[.,]\d+)?)\s*(?:g\/m2|g\/m²|gsm)\b/i);
 const area=q.match(/\b(\d+(?:[.,]\d+)?)\s*m(?:2|²)\b/i);\n const denier=q.match(/\b(\d+(?:[.,]\d+)?)\s*(?:denye|denier)\b/i);\n const tpm=q.match(/\b(\d+(?:[.,]\d+)?)\s*tpm\b/i);\n const tpi=q.match(/\b(\d+(?:[.,]\d+)?)\s*tpi\b/i);\n const blend=q.match(/\b(\d+(?:[.,]\d+)?)\s*%\s*(?:oran)?\s*(?:,|ile|için)?\s*(\d+(?:[.,]\d+)?)\s*kg\b/i);
 try{
 if(ne){const r=evaluateFormula('count_conversion',{ne:Number(ne[1].replace(',','.'))});return {type:'calculation',title:'İplik numara dönüşümü',text:`Ne: ${fmt(r.outputs.Ne)}\nNm: ${fmt(r.outputs.Nm)}\nTex: ${fmt(r.outputs.Tex)}\n${r.assumptions.join(' ')}`};}
 if(tex&&kg){const r=evaluateFormula('yarn_length_candidate',{massKg:Number(kg[1].replace(',','.')),tex:Number(tex[1].replace(',','.'))});return {type:'calculation',title:'İplik uzunluğu',text:`Teorik uzunluk: ${fmt(r.outputs.lengthKm)} km (${fmt(r.outputs.lengthM)} m)`};}
 if(denier){const r=evaluateFormula('denier_conversion',{denier:Number(denier[1].replace(',','.'))});return {type:'calculation',title:'Denye dönüşümü',text:`Tex: ${fmt(r.outputs.tex)} · dtex: ${fmt(r.outputs.dtex)}`};}
 if(tpm||tpi){const r=evaluateFormula('twist_conversion',{tpm:tpm?Number(tpm[1].replace(',','.')):Number(tpi[1].replace(',','.'))*39.3700787402});return {type:'calculation',title:'Büküm dönüşümü',text:`${fmt(r.outputs.tpm)} TPM · ${fmt(r.outputs.tpi)} TPI`};}
 if(blend){const r=evaluateFormula('blend_mass_candidate',{totalKg:Number(blend[2].replace(',','.')),percent:Number(blend[1].replace(',','.'))});return {type:'calculation',title:'Karışım hesabı',text:`Bileşen: ${fmt(r.outputs.componentKg)} kg · Diğer: ${fmt(r.outputs.remainderKg)} kg`};}
 if(width){const r=evaluateFormula('fabric_width_conversion_candidate',{widthCm:Number(width[1].replace(',','.'))});return {type:'calculation',title:'En dönüşümü',text:`${fmt(r.outputs.widthM)} m · ${fmt(r.outputs.widthInches)} in`};}
 if(kg&&gsm&&area){const r=evaluateFormula('fabric_gsm_candidate',{massGrams:Number(kg[1].replace(',','.'))*1000,areaM2:Number(area[1].replace(',','.'))});return {type:'calculation',title:'Gramaj hesaplaması',text:`Teorik gramaj: ${fmt(r.outputs.gsm)} g/m²`};}
 }catch(e){return {type:'error',text:e.message};}
 const hits=TEXTILE_GLOSSARY.filter(x=>q.includes(x.term.toLocaleLowerCase('tr-TR'))||x.aliases?.some(a=>q.includes(a.toLocaleLowerCase('tr-TR')))).slice(0,3);
 if(hits.length)return {type:'knowledge',title:'Sözlük eşleşmesi',text:hits.map(x=>x.term+': '+x.definition).join('\n\n')};
 return {type:'route',label:route.label,text:`Seçilen araç: ${route.label}\n${route.description}\n\nBu yerel işlem katmanı bazı hesaplama ve sözlük sorgularını gerçekleştirebilir; genel amaçlı canlı AI modeli değildir. Girdi örnekleri: “30 Ne”, “120 cm”, “2 kg 20 Tex”.`};
}
