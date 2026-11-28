const number = (value, label) => { const n=Number(String(value??"").trim().replace(",",".")); if(!Number.isFinite(n)||n<=0) throw new Error(label+" pozitif ve sonlu olmalıdır."); return n; };
export function analyzeKopsMeasurementSeries(samples){
 if(!Array.isArray(samples)||samples.length<2) throw new Error("Karşılaştırma için en az iki ölçüm çifti gereklidir.");
 const pairs=samples.map((s,i)=>({index:i+1,predicted:number(s.predicted,"Tahmin "+(i+1)),measured:number(s.measured,"Ölçüm "+(i+1))}));
 const errors=pairs.map(p=>p.predicted-p.measured), abs=errors.map(Math.abs), pct=errors.map((e,i)=>e/pairs[i].measured*100);
 const mean=arr=>arr.reduce((a,b)=>a+b,0)/arr.length;
 const bias=mean(errors), mae=mean(abs), rmse=Math.sqrt(mean(errors.map(e=>e*e))), mape=mean(pct.map(Math.abs));
 const result={sampleCount:pairs.length,pairs:Object.freeze(pairs.map((p,i)=>Object.freeze({...p,error:errors[i],absoluteError:abs[i],relativeErrorPercent:pct[i]}))),bias,mae,rmse,mape,maxAbsoluteError:Math.max(...abs),meanMeasured:mean(pairs.map(p=>p.measured)),meanPredicted:mean(pairs.map(p=>p.predicted)),note:"Bu özet yalnızca girilen örnekler için geçerlidir; farklı iplik ve paket koşullarına genellenemez."};
 return Object.freeze(result);
}
