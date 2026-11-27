// Rieter G 37 machine-length calculation, source-bound to official V7 brochure p.26.
import { calculateRieterG37MachineLengthMm } from "./g37-machine-length-calculations.js";
export function createG37MachineLengthCalculationDefinitions(){
 return [{
  id:"rieter.g37.machine-length",label:"Rieter G 37 toplam makine uzunluğu",domain:"ring-spinning",version:"1.0.0",
  source:"Rieter G 37 Türkçe teknik broşürü, 3218-v7, sayfa 26.",
  provenance:{sourceType:"manufacturer-official-brochure",reference:"https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-37-ring-spinning-machine-brochure-3218-v7-99472-tr.pdf",revision:"3218-v7, p.26",accessedAt:"2026-11-27",notes:"G 37 standart ve ayrı G 37 1200 ekonomik varyantı birbirinden ayrılmıştır; konfigürasyon açıkça seçilir."},
  assumptions:[
   "L = (iğ sayısı / 2 × iğler arası mesafe) + ara tahrik (IMD) + emiş/makine sonu konfigürasyonuna ait sabit C.",
   "Standart G 37 tek taraflı emiş 1.632 iğe kadar; çift taraflı emiş 1.296 iğden itibaren ve IMD ile belirtilmiştir.",
   "Ara tahriksiz kapasite 1.248 iğe kadar tüm ham maddeler; 70 mm aralıkta %100 pamuk için 1.440 iğe kadardır.",
   "Standart minimum 288 iğdir; 144 iğ yalnızca talep üzerine ve ayrı onayla hesaplanır.",
   "G 37 1200 ekonomik varyantı ayrı bir 1.200 iğ, 70 mm, tek taraflı emiş, ROBOload ve IMD'siz konfigürasyondur.",
   "Sonuç broşürdeki geometrik makine uzunluğudur; servis boşlukları, bina yerleşimi ve müşteri özel donanımları dahil değildir."
  ],
  inputs:[
   {name:"machineVariant",type:"string",enum:["standard","g37-1200"]},
   {name:"spindleCount",type:"number",integer:true,min:144},
   {name:"special144SpindleConfiguration",type:"boolean",required:false},
   {name:"spindleGaugeMm",type:"number",enum:[70,75]},
   {name:"suctionConfiguration",type:"string",enum:["single-sided","double-sided"]},
   {name:"endConfiguration",type:"string",enum:["roboload-wildload","roboload","winder-link"]},
   {name:"intermediateDrive",type:"string",enum:["with-imd","without-imd"]},
   {name:"rawMaterialCategory",type:"string",required:false,enum:["cotton","other"]}
  ],
  outputUnit:"mm",
  formula:"L = (iğ sayısı / 2 × iğler arası mesafe) + IMD (600 mm veya 0) + C (emiş ve makine sonu konfigürasyonuna bağlı sabit)",
  calculate:input=>calculateRieterG37MachineLengthMm(input).totalLengthMm
 }];
}
