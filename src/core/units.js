function conversionResult(value) {
  if (!Number.isFinite(value) || value <= 0) {
    throw Error("Dönüşüm sonucu sonlu ve pozitif bir sayı olmalıdır.");
  }
  return value;
}

export function toTex(value,unit){
  value=Number(value);
  if(!(Number.isFinite(value)&&value>0))throw Error('Pozitif ve geçerli değer giriniz.');
  switch(unit){
    case 'Nm':return conversionResult(1000/value);
    case 'Ne':return conversionResult(590.5/value);
    case 'Tex':return conversionResult(value);
    case 'dTex':return conversionResult(value/10);
    default:throw Error('Birim seçimi geçersiz.');
  }
}
export function fromTex(tex,unit){
  if(!(Number.isFinite(tex)&&tex>0))throw Error('Tex pozitif ve geçerli olmalıdır.');
  switch(unit){
    case 'Nm':return conversionResult(1000/tex);
    case 'Ne':return conversionResult(590.5/tex);
    case 'Tex':return conversionResult(tex);
    case 'dTex':return conversionResult(tex*10);
    default:throw Error('Birim seçimi geçersiz.');
  }
}
export const countUnits=['Nm','Ne','Tex','dTex'];
