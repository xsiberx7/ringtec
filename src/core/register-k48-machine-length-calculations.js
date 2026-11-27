// Rieter K 48 machine-length calculation, source-bound to official Turkish V6 brochure p.30.
import { calculateRieterK48MachineLengthMm } from "./k48-machine-length-calculations.js";
export function createK48MachineLengthCalculationDefinitions(){
 return [{
  id:"rieter.k48.machine-length",label:"Rieter K 48 toplam makine uzunluğu",domain:"ring-spinning",version:"1.0.0",
  source:"Rieter K 48 Türkçe teknik broşürü, 3237-v6, sayfa 30.",
  provenance:{sourceType:"manufacturer-official-brochure",reference:"https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-k-48-compact-spinning-machine-brochure-3237-v6-99474-tr.pdf",revision:"3237-v6, p.30",accessedAt:"2026-11-27",notes:"K 48 IMD uzunluğu 70 mm iğ aralığında 630 mm, 75 mm'de 600 mm'dir; G 37/G 38 değerleriyle birleştirilmez."},
  assumptions:[
   "L = (iğ sayısı / 2 × iğler arası mesafe) + ara tahrik (IMD) + emiş/makine sonu konfigürasyonuna ait sabit C.",
   "IMD uzunluğu 70 mm iğ aralığında 630 mm; 75 mm iğ aralığında 600 mm'dir.",
   "Tek taraflı emiş en fazla 1.440 iğ; çift taraflı emiş 1.296 iğden itibaren ve IMD ile belirtilmiştir.",
   "Ara tahriksiz kapasite 1.248 iğe kadar tüm ham maddeler; 70 mm aralıkta %100 pamuk için 1.440 iğe kadardır.",
   "Standart minimum 288 iğdir; 144 iğ yalnızca talep üzerine ve ayrı onayla hesaplanır.",
   "Sonuç broşürdeki geometrik makine uzunluğudur; servis boşlukları, bina yerleşimi ve müşteri özel donanımları dahil değildir."
  ],
  inputs:[
   {name:"spindleCount",type:"number",integer:true,min:144},
   {name:"special144SpindleConfiguration",type:"boolean",required:false},
   {name:"spindleGaugeMm",type:"number",enum:[70,75]},
   {name:"suctionConfiguration",type:"string",enum:["single-sided","double-sided"]},
   {name:"endConfiguration",type:"string",enum:["roboload-wildload","roboload","winder-link"]},
   {name:"intermediateDrive",type:"string",enum:["with-imd","without-imd"]},
   {name:"rawMaterialCategory",type:"string",enum:["cotton","other"]}
  ],
  outputUnit:"mm",
  formula:"L = (iğ sayısı / 2 × iğler arası mesafe) + IMD (70 mm aralıkta 630 mm; 75 mm aralıkta 600 mm; yoksa 0) + C",
  calculate:input=>calculateRieterK48MachineLengthMm(input).totalLengthMm
 }];
}
