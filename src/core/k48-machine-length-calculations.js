// Rieter K 48 machine-length equation from official Turkish V6 brochure, p.30.
// K 48 geometry is deliberately separate from G 37/G 38: IMD is 630 mm at 70 mm
// gauge and 600 mm at 75 mm gauge; single-sided suction is limited to 1,440 spindles.
import { integerNumber, requiredText } from "./validators.js";
const FIXED_LENGTH_MM=Object.freeze({
 "single-sided":Object.freeze({"roboload-wildload":5828,"roboload":5185,"winder-link":4180}),
 "double-sided":Object.freeze({"roboload-wildload":7284,"roboload":6641,"winder-link":5636})
});
const positiveResult=value=>{if(!Number.isFinite(value)||value<=0)throw new Error("K 48 makine uzunluğu sonlu ve sıfırdan büyük olmalıdır.");return value;};
export function calculateRieterK48MachineLengthMm({spindleCount,spindleGaugeMm,suctionConfiguration,endConfiguration,intermediateDrive,rawMaterialCategory,special144SpindleConfiguration=false}){
 const count=integerNumber(spindleCount,"İğ sayısı");
 if(![70,75].includes(spindleGaugeMm))throw new Error("İğler arası mesafe 70 veya 75 mm olmalıdır.");
 const suction=requiredText(suctionConfiguration,"Emiş konfigürasyonu");
 const end=requiredText(endConfiguration,"Makine sonu konfigürasyonu");
 const imd=requiredText(intermediateDrive,"Ara tahrik seçimi");
 const material=requiredText(rawMaterialCategory,"Ham madde grubu");
 if(typeof special144SpindleConfiguration!=="boolean")throw new Error("144 iğ özel sipariş onayı geçersiz.");
 if(special144SpindleConfiguration&&count!==144)throw new Error("144 iğ özel sipariş seçeneği yalnızca 144 iğ sayısıyla kullanılabilir.");
 if(count===144&&!special144SpindleConfiguration)throw new Error("144 iğ konfigürasyonu yalnızca talep üzerine belirtilmiştir; özel sipariş seçimini açıkça onaylayın.");
 if(!["cotton","other"].includes(material))throw new Error("Ham madde grubu geçersiz.");
 if(!Object.hasOwn(FIXED_LENGTH_MM,suction))throw new Error("Desteklenmeyen emiş konfigürasyonu.");
 if(!Object.hasOwn(FIXED_LENGTH_MM[suction],end))throw new Error("Desteklenmeyen makine sonu konfigürasyonu.");
 if(!["with-imd","without-imd"].includes(imd))throw new Error("Ara tahrik seçimi geçersiz.");
 const maxSpindles=spindleGaugeMm===70?1824:1632;
 if(count<(special144SpindleConfiguration?144:288)||count>maxSpindles||count%48!==0)throw new Error("İğ sayısı 48'in katı olmalı ve seçilen K 48 iğ aralığının kapasitesi içinde kalmalıdır.");
 if(suction==="single-sided"&&count>1440)throw new Error("K 48 broşüründe tek taraflı emiş en fazla 1.440 iğ için belirtilmiştir.");
 if(suction==="double-sided"&&(count<1296||imd!=="with-imd"))throw new Error("K 48 çift taraflı emiş 1.296 iğden itibaren ve ara tahrikle birlikte belirtilmiştir.");
 if(imd==="without-imd"){
  const limit=spindleGaugeMm===70&&material==="cotton"?1440:1248;
  if(count>limit)throw new Error("Ara tahriksiz K 48 sınırı seçilen iğ aralığı ve ham madde grubu için aşılıyor.");
 }
 const intermediateDriveMm=imd==="with-imd"?(spindleGaugeMm===70?630:600):0;
 const fixedLengthMm=FIXED_LENGTH_MM[suction][end];
 const spindleSectionLengthMm=count/2*spindleGaugeMm;
 return Object.freeze({totalLengthMm:positiveResult(spindleSectionLengthMm+intermediateDriveMm+fixedLengthMm),spindleSectionLengthMm,intermediateDriveMm,fixedLengthMm,spindleCount:count,spindleGaugeMm,suctionConfiguration:suction,endConfiguration:end,intermediateDrive:imd,rawMaterialCategory:material});
}
