import test from "node:test";
import assert from "node:assert/strict";
import {createIntegratedScenarioSnapshot,createIntegratedScenarioCsv,validateIntegratedScenarioReport} from "../src/core/integrated-scenario-management.js";
const input={rovingCount:2,rovingUnit:"nm",rovingMassKg:100,fibres:[{name:"Pamuk",percent:60},{name:"Viskon",percent:40}],yarnCount:20,yarnUnit:"ne",elastanePercent:2,lossPercent:1,targetKg:80,referencetubeDiameterMm:35,referenceheightMm:150,referencebottomDiameterMm:70,referencetopDiameterMm:78,referenceNetYarnMassG:100,targettubeDiameterMm:35,targetheightMm:150,targetbottomDiameterMm:70,targettopDiameterMm:78};
const result={packageModel:{calibration:{effectiveDensity:0.42,yarnVolumeCm3:119.04},targetVolumeCm3:238.08,estimatedNetCopMassG:100},scenarios:[
 {type:"elastansız",finalYarnMassKg:98,sheathMassKg:98,elastaneMassKg:0,yarnLengthKm:4900,netCopMassG:100,copCountAvailable:980,requiredCopCount:800,targetDifferenceKg:18,targetCanBeMet:true,totalDraftRatio:2.5},
 {type:"elastanlı",finalYarnMassKg:100,sheathMassKg:98,elastaneMassKg:2,yarnLengthKm:5000,netCopMassG:100,copCountAvailable:1000,requiredCopCount:800,targetDifferenceKg:20,targetCanBeMet:true,totalDraftRatio:2.55}
]};
const manualResult={...result,packageModel:null};
test("snapshot retains inputs, blend, both scenarios and measured geometry",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"Deneme A",input,result});
 assert.equal(snapshot.name,"Deneme A");
 assert.deepEqual(snapshot.inputs.fibreMix,[{name:"Pamuk",percent:60},{name:"Viskon",percent:40}]);
 assert.equal(snapshot.results.elastaneFree.finalYarnMassKg,98);
 assert.equal(snapshot.results.elastaneIncluded.finalYarnMassKg,100);
 assert.equal(snapshot.results.elastaneIncluded.elastaneMassKg,2);
 assert.equal(snapshot.packageModel.effectiveDensity,0.42);
 assert.deepEqual(snapshot.packageModel.referenceGeometry,{tubeDiameterMm:35,heightMm:150,bottomDiameterMm:70,topDiameterMm:78});
 assert.deepEqual(snapshot.packageModel.targetGeometry,{tubeDiameterMm:35,heightMm:150,bottomDiameterMm:70,topDiameterMm:78});
 assert.ok(Object.isFrozen(snapshot)&&Object.isFrozen(snapshot.inputs)&&Object.isFrozen(snapshot.results.elastaneFree)&&Object.isFrozen(snapshot.inputs.fibreMix)&&Object.isFrozen(snapshot.packageModel.referenceGeometry));
});
test("manual package-mass snapshots remain supported",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"Manuel",input:{...input,referencetubeDiameterMm:"",referenceheightMm:"",referencebottomDiameterMm:"",referencetopDiameterMm:"",referenceNetYarnMassG:"",targettubeDiameterMm:"",targetheightMm:"",targetbottomDiameterMm:"",targettopDiameterMm:""},result:manualResult});
 assert.equal(snapshot.packageModel,null);
});
test("scenario name is required and limited",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:" ",input,result}),/adı girilmelidir/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"x".repeat(49),input,result}),/48 karakter/);
});
test("incomplete calculation output is rejected",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input,result:{scenarios:[]}}),/Geçerli bir simülasyon sonucu/);
  assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input,result:{scenarios:[result.scenarios[0]]}}),/Geçerli bir simülasyon sonucu/);
});
test("required numeric inputs and fibre composition are checked",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,yarnCount:0},result}),/Nihai iplik numarası/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,fibres:[]},result}),/elyaf karışımı/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,fibres:[{name:"Pamuk",percent:70}]},result}),/toplamı %100/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,elastanePercent:101},result}),/0 ile 100/);
});
test("partial measured geometry is rejected rather than silently omitted",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,targettopDiameterMm:""},result}),/geometri ölçülerinin tamamı/);
  assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input:{...input,referencetubeDiameterMm:""},result}),/geometri ölçülerinin tamamı/);
});
test("invalid scenario metrics are rejected",()=>{
 const invalid={...result,scenarios:[result.scenarios[0],{...result.scenarios[1],requiredCopCount:1.5}]};
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"A",input,result:invalid}),/tam sayı/);
});

test("CSV export keeps a stable column count for measured and manual packages",()=>{
 const measuredInput={...input,targetKg:102,fibres:[{name:"+CMD",percent:60},{name:"Viskon",percent:40}]};
 const measuredResult={...result,scenarios:result.scenarios.map((item,index)=>({...item,requiredCopCount:1020,targetDifferenceKg:index===0?-4:-2,targetCanBeMet:false}))};
 const measured=createIntegratedScenarioSnapshot({name:"=SUM(A1:A2)",input:measuredInput,result:measuredResult});
 const manualInput={...input,referencetubeDiameterMm:"",referenceheightMm:"",referencebottomDiameterMm:"",referencetopDiameterMm:"",referenceNetYarnMassG:"",targettubeDiameterMm:"",targetheightMm:"",targetbottomDiameterMm:"",targettopDiameterMm:""};
 const manual=createIntegratedScenarioSnapshot({name:"Manuel",input:manualInput,result:manualResult});
 const csv=createIntegratedScenarioCsv([measured,manual]);
  const records=parseCsvRecords(csv);
  assert.equal(records.length,3);
  assert.ok(records.every(record=>record.length===33));
  assert.equal(records[1][0],"'=SUM(A1:A2)");
  assert.equal(records[1][4],"'+CMD 60%; Viskon 40%");
  assert.equal(records[1][31],"-2");
  assert.equal(records[1][19],"0.42");
  assert.equal(records[2][0],"Manuel");
});
test("CSV export rejects empty, oversized and malformed scenario collections",()=>{
 assert.throws(()=>createIntegratedScenarioCsv([]),/en az bir senaryo/);
 assert.throws(()=>createIntegratedScenarioCsv(Array(9).fill({})),/en fazla 8/);
 assert.throws(()=>createIntegratedScenarioCsv([{name:"Eksik"}]),/geçersiz senaryo/);
});

test("report validation returns stable dimensions and measured-package count",()=>{
 const measured=createIntegratedScenarioSnapshot({name:"Ölçümlü",input,result});
 const manualInput={...input,referencetubeDiameterMm:"",referenceheightMm:"",referencebottomDiameterMm:"",referencetopDiameterMm:"",referenceNetYarnMassG:"",targettubeDiameterMm:"",targetheightMm:"",targetbottomDiameterMm:"",targettopDiameterMm:""};
 const manual=createIntegratedScenarioSnapshot({name:"Manuel",input:manualInput,result:manualResult});
 assert.deepEqual(validateIntegratedScenarioReport([measured,manual]),{scenarioCount:2,columnCount:33,rowCount:3,dataRowCount:2,measuredGeometryCount:1,manualGeometryCount:1});
});
test("report validation rejects malformed nested result, blend and package geometry",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"A",input,result});
 assert.throws(()=>validateIntegratedScenarioReport([{...snapshot,results:{...snapshot.results,elastaneIncluded:{...snapshot.results.elastaneIncluded,yarnLengthKm:NaN}}}]),/sonuç alanı geçersiz/);
 assert.throws(()=>validateIntegratedScenarioReport([{...snapshot,inputs:{...snapshot.inputs,fibreMix:[{name:"Pamuk",percent:60}]}}]),/elyaf karışımı geçersiz/);
 assert.throws(()=>validateIntegratedScenarioReport([{...snapshot,packageModel:{...snapshot.packageModel,targetGeometry:{...snapshot.packageModel.targetGeometry,topDiameterMm:0}}}]),/geometrisi geçersiz/);
});
test("CSV report handles quotes, delimiters and newlines without changing column count",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:'Deneme; "A"\nİkinci satır',input:{...input,fibres:[{name:'Pamuk; "A"',percent:60},{name:"Viskon",percent:40}]},result});
 const csv=createIntegratedScenarioCsv([snapshot]);
 assert.ok(csv.includes('"Deneme; ""A""\nİkinci satır"'));
 assert.ok(csv.includes('"Pamuk; ""A"" 60%; Viskon 40%"'));
});

const parseCsvRecords=csv=>{
 const source=csv.replace(/^\uFEFF/,"");
 const records=[];let row=[],field="",quoted=false,afterQuote=false;
 for(let i=0;i<source.length;i++){
  const ch=source[i];
  if(quoted){
   if(ch==='"'&&source[i+1]==='"'){field+='"';i++;}
   else if(ch==='"'){quoted=false;afterQuote=true;}
   else field+=ch;
  }else if(afterQuote){
   if(ch===";"){row.push(field);field="";afterQuote=false;}
   else if(ch==="\r"&&source[i+1]==="\n"){row.push(field);records.push(row);row=[];field="";afterQuote=false;i++;}
    else if(ch==="\r"||ch==="\n")throw new Error("CSV satır sonu CRLF olmalıdır.");
   else throw new Error("CSV kapanmış alanından sonra geçersiz karakter.");
  }else if(ch==='"'){
   if(field!=="")throw new Error("CSV tırnağı alan başında açılmalıdır.");
   quoted=true;
  }else if(ch===";"){row.push(field);field="";}
  else if(ch==="\r"&&source[i+1]==="\n"){row.push(field);records.push(row);row=[];field="";i++;}
  else if(ch==="\r"||ch==="\n")throw new Error("CSV satır sonu CRLF olmalıdır.");
  else field+=ch;
 }
 if(quoted)throw new Error("CSV tırnak kapanışı eksik.");
 row.push(field);records.push(row);
 return records;
};
test("CSV records parse to exactly 33 fields with quoted separators and multiline cells",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:'Deneme; "A"\nİkinci satır',input:{...input,fibres:[{name:'Pamuk; "A"',percent:60},{name:"Viskon",percent:40}]},result});
 const records=parseCsvRecords(createIntegratedScenarioCsv([snapshot]));
 assert.equal(records.length,2);
 assert.equal(records[0].length,33);
 assert.ok(records.every(row=>row.length===33));
 assert.equal(records[1][0],'Deneme; "A"\nİkinci satır');
 assert.equal(records[1][4],'Pamuk; "A" 60%; Viskon 40%');
});
test("report summary distinguishes measured and manual scenarios",()=>{
 const measured=createIntegratedScenarioSnapshot({name:"Ölçümlü",input,result});
 const manualInput={...input,referencetubeDiameterMm:"",referenceheightMm:"",referencebottomDiameterMm:"",referencetopDiameterMm:"",referenceNetYarnMassG:"",targettubeDiameterMm:"",targetheightMm:"",targetbottomDiameterMm:"",targettopDiameterMm:""};
 const manual=createIntegratedScenarioSnapshot({name:"Manuel",input:manualInput,result:manualResult});
 assert.deepEqual(validateIntegratedScenarioReport([measured,manual]),{scenarioCount:2,columnCount:33,rowCount:3,dataRowCount:2,measuredGeometryCount:1,manualGeometryCount:1});
});
test("CSV report rejects non-object result and negative elastane mass",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"A",input,result});
 assert.throws(()=>validateIntegratedScenarioReport([{...snapshot,results:{...snapshot.results,elastaneIncluded:null}}]),/sonuç nesnesi geçersiz/);
 assert.throws(()=>validateIntegratedScenarioReport([{...snapshot,results:{...snapshot.results,elastaneIncluded:{...snapshot.results.elastaneIncluded,elastaneMassKg:-1}}}]),/elastan kütlesi negatif olamaz/);
});

test("report validation checks theoretical mass balance and target consistency",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"A",input,result});
 const wrongMass={...snapshot,results:{...snapshot.results,elastaneIncluded:{...snapshot.results.elastaneIncluded,finalYarnMassKg:snapshot.results.elastaneIncluded.finalYarnMassKg+2}}};
 assert.throws(()=>validateIntegratedScenarioReport([wrongMass]),/kütle dengesi uyuşmuyor/);
 const wrongTarget={...snapshot,results:{...snapshot.results,elastaneIncluded:{...snapshot.results.elastaneIncluded,targetCanBeMet:!snapshot.results.elastaneIncluded.targetCanBeMet}}};
 assert.throws(()=>validateIntegratedScenarioReport([wrongTarget]),/hedef durumu kütleyle uyuşmuyor/);
 const wrongCount={...snapshot,results:{...snapshot.results,elastaneIncluded:{...snapshot.results.elastaneIncluded,requiredCopCount:99}}};
 assert.throws(()=>validateIntegratedScenarioReport([wrongCount]),/gerekli kops sayısı uyuşmuyor/);
});
test("report validation rejects inconsistent measured package mass",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"Ölçümlü",input,result});
 const wrong={...snapshot,packageModel:{...snapshot.packageModel,estimatedNetCopMassG:snapshot.packageModel.estimatedNetCopMassG+1}};
 assert.throws(()=>validateIntegratedScenarioReport([wrong]),/paket modeli ve net kops kütlesi uyuşmuyor/);
});
test("report validation rejects unsupported yarn unit labels",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"A",input,result});
 assert.throws(()=>validateIntegratedScenarioReport([{...snapshot,inputs:{...snapshot.inputs,yarnUnit:"custom"}}]),/birim alanı geçersiz/);
});

test("CSV export neutralizes Unicode-whitespace-prefixed text formulas but preserves numeric negatives",()=>{
 const safeInput={...input,targetKg:102,fibres:[{name:" \u00a0@SUM(1,1)",percent:60},{name:"Viskon",percent:40}]};
 const safeResult={...result,scenarios:result.scenarios.map((item,index)=>({...item,requiredCopCount:1020,targetDifferenceKg:index===0?-4:-2,targetCanBeMet:false}))};
 const snapshot=createIntegratedScenarioSnapshot({name:"Güvenli",input:safeInput,result:safeResult});
 const injected={...snapshot,name:" \t=1+1",inputs:{...snapshot.inputs,fibreMix:[{name:" \u00a0@SUM(1,1)",percent:60},{name:"Viskon",percent:40}]}};
 const records=parseCsvRecords(createIntegratedScenarioCsv([injected]));
 assert.equal(records.length,2);
 assert.equal(records[0].length,33);
 assert.equal(records[1][0],"' \t=1+1");
 assert.equal(records[1][4],"' \u00a0@SUM(1,1) 60%; Viskon 40%");
 assert.equal(records[1][31],"-2");
 assert.ok(createIntegratedScenarioCsv([injected]).startsWith("\uFEFF"));
 assert.ok(createIntegratedScenarioCsv([injected]).includes("\r\n"));
});
test("CSV report rejects duplicate scenario names without changing case",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"Deneme",input,result});
 const duplicate={...snapshot,name:"deneme"};
 assert.throws(()=>validateIntegratedScenarioReport([snapshot,duplicate]),/adları benzersiz/);
 assert.throws(()=>createIntegratedScenarioCsv([snapshot,duplicate]),/adları benzersiz/);
});


test("CSV parser rejects malformed quote placement and unterminated quoted fields",()=>{
 assert.throws(()=>parseCsvRecords('"başlık"x;alan'),/kapanmış alanından sonra/);
 assert.throws(()=>parseCsvRecords('baş"lık;alan'),/alan başında/);
 assert.throws(()=>parseCsvRecords('"kapanmayan;alan'),/kapanışı eksik/);
 assert.throws(()=>parseCsvRecords('"alan"\nsonraki'),/CRLF/);
});
test("CSV round-trip preserves empty optional geometry cells and trailing empty fields",()=>{
 const manualInput={...input,referencetubeDiameterMm:"",referenceheightMm:"",referencebottomDiameterMm:"",referencetopDiameterMm:"",referenceNetYarnMassG:"",targettubeDiameterMm:"",targetheightMm:"",targetbottomDiameterMm:"",targettopDiameterMm:""};
 const snapshot=createIntegratedScenarioSnapshot({name:"Manuel boş geometri",input:manualInput,result:manualResult});
 const rows=parseCsvRecords(createIntegratedScenarioCsv([snapshot]));
 assert.equal(rows.length,2);
 assert.equal(rows[1].length,33);
 assert.deepEqual(rows[1].slice(10,19),Array(9).fill(""));
 assert.equal(rows[1][32],"Evet");
 assert.deepEqual(parseCsvRecords("ilk;ikinci;"),[["ilk","ikinci",""]]);
});
test("duplicate scenario names follow Turkish case-insensitive comparison",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"Işık",input,result});
 const dotless={...snapshot,name:"ışık"};
 assert.throws(()=>validateIntegratedScenarioReport([snapshot,dotless]),/adları benzersiz/);
 const dotted=createIntegratedScenarioSnapshot({name:"İpek",input,result});
 const lowerDotted={...dotted,name:"ipek"};
 assert.throws(()=>createIntegratedScenarioCsv([dotted,lowerDotted]),/adları benzersiz/);
});


test("duplicate scenario names normalize canonically equivalent Unicode",()=>{
 const composed=createIntegratedScenarioSnapshot({name:"Çözüm",input,result});
 const decomposed={...composed,name:"C\u0327o\u0308zu\u0308m"};
 assert.throws(()=>validateIntegratedScenarioReport([composed,decomposed]),/adları benzersiz/);
 assert.throws(()=>createIntegratedScenarioCsv([composed,decomposed]),/adları benzersiz/);
});
test("duplicate scenario names ignore surrounding whitespace after Unicode normalization",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"Örnek",input,result});
 const padded={...snapshot,name:"  O\u0308rnek  "};
 assert.throws(()=>validateIntegratedScenarioReport([snapshot,padded]),/adları benzersiz/);
});


test("snapshot rejects package diameters that do not exceed the tube diameter",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"Hatalı geometri",input:{...input,referencebottomDiameterMm:35},result}),/masura dış çapından büyük olmalıdır/);
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"Hatalı hedef",input:{...input,targettopDiameterMm:34},result}),/masura dış çapından büyük olmalıdır/);
});
test("CSV report rejects forged package geometry inside the tube boundary",()=>{
 const snapshot=createIntegratedScenarioSnapshot({name:"Ölçümlü",input,result});
 const invalid={...snapshot,packageModel:{...snapshot.packageModel,referenceGeometry:{...snapshot.packageModel.referenceGeometry,bottomDiameterMm:35}}};
 assert.throws(()=>validateIntegratedScenarioReport([invalid]),/masura dış çapından büyük olmalıdır/);
});


test("snapshot rejects malformed measured package model structures with clear errors",()=>{
 for(const packageModel of [{},[],{calibration:null},{calibration:[]},{calibration:{effectiveDensity:0.42}}]){
  assert.throws(()=>createIntegratedScenarioSnapshot({name:"Eksik model",input,result:{...result,packageModel}}),/paket modeli nesne olmalıdır|kalibrasyon verisi geçersiz|Referans paket hacmi/);
 }
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"Yanlış tür",input,result:{...result,packageModel:false}}),/paket modeli nesne olmalıdır/);
});
test("snapshot rejects malformed scenario entries before reading their type",()=>{
 assert.throws(()=>createIntegratedScenarioSnapshot({name:"Bozuk kayıt",input,result:{...result,scenarios:[null,result.scenarios[1]]}}),/senaryo kayıtlarının yapısı geçersiz/);
});
