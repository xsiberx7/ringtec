// Reusable Mini Skill calculations. Unit definitions are explicit; formulas are kept transparent.
const positive=(v,n)=>{v=Number(v);if(!Number.isFinite(v)||v<=0)throw Error(n+" must be positive.");return v};
export function toTex(value,unit){
 value=positive(value,"Count");
 switch(unit){case"tex":return value;case"dtex":return value/10;case"nm":return 1000/value;case"ne":return 590.5/value;default:throw Error("Unsupported unit");}
}
export function fromTex(tex){
 tex=positive(tex,"Tex");
 return {tex,nm:1000/tex,ne:590.5/tex,dtex:tex*10};
}
export function twistConversions(tpm){tpm=positive(tpm,"TPM");return {tpm,tpi:tpm/39.3701};}
export function twistCoefficient(tex,tpm,system="metric"){
 tex=positive(tex,"Tex");tpm=positive(tpm,"TPM");
 // alpha metric convention: TPM * sqrt(tex) / 1000; flag formula convention for review.
 const alphaMetric=tpm*Math.sqrt(tex)/1000;
 const ne=590.5/tex, tpi=tpm/39.3701, alphaEnglish=tpi/Math.sqrt(ne);
 return {alphaMetric,alphaEnglish,conventionNote:"Values use stated conventions; verify the coefficient convention against the technical source."};
}
export function multiplyDrafts(drafts){if(!Array.isArray(drafts)||drafts.length===0)throw Error("Draft list required.");return drafts.reduce((p,v)=>p*positive(v,"Draft"),1);}
export function copWeight(gross,tare,copCount){gross=positive(gross,"Gross");tare=Number(tare);copCount=positive(copCount,"Cop count");if(!Number.isFinite(tare)||tare<0||gross<=tare)throw Error("Check gross and tare.");const net=gross-tare;return {netCopGrams:net,totalKg:net*copCount/1000};}
export function elastaneComposition(totalWeight,percent){totalWeight=positive(totalWeight,"Total weight");percent=Number(percent);if(!Number.isFinite(percent)||percent<0||percent>100)throw Error("Percentage must be 0-100.");return {componentWeight:totalWeight*percent/100,baseWeight:totalWeight*(1-percent/100)};}
export function compareScenarios(scenarios){if(!Array.isArray(scenarios)||scenarios.length<2)throw Error("At least two scenarios required.");return scenarios.map((s,i)=>({scenario:i+1,...s}));}
