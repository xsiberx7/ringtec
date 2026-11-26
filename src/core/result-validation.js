// Numeric result guards and display helpers for RINGTEX ring-spinning calculations.
export function resultNumber(value,field="Sonuç"){
 if(typeof value!=="number"||!Number.isFinite(value))throw Error(field+" hesaplanabilir bir sayı değil.");
 return value;
}
export function resultRange(value,{min=-Infinity,max=Infinity,field="Sonuç",inclusive=true}={}){
 resultNumber(value,field);
 const ok=inclusive?value>=min&&value<=max:value>min&&value<max;
 if(!ok)throw Error(field+" izin verilen aralığın dışında.");
 return value;
}
export function roundResult(value,digits=2){
 resultNumber(value);
 if(!Number.isInteger(digits)||digits<0||digits>12)throw Error("Yuvarlama basamağı 0-12 arasında tam sayı olmalıdır.");
 const factor=10**digits;
 const rounded=Math.round((value+Number.EPSILON)*factor)/factor;
 // Avoid exposing JavaScript's signed negative zero in displayed results.
 return resultNumber(Object.is(rounded,-0)?0:rounded,"Yuvarlanmış sonuç");
}
export function checkedRatio(numerator,denominator,{field="Oran",min=0,max=Infinity}={}){
 resultNumber(numerator,"Pay");resultNumber(denominator,"Payda");
 if(denominator===0)throw Error("Payda sıfır olamaz.");
 const ratio=numerator/denominator;
 resultNumber(ratio,field);
 if(numerator!==0&&ratio===0)throw Error(field+" kayan nokta hassasiyeti nedeniyle sıfıra düştü.");
 return resultRange(ratio,{min,max,field});
}
