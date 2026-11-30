import { renderCalculationTraceList } from "./calculation-trace.js";
import { positiveNumber } from "../core/validators.js";

const fmt = value => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 5 }).format(value);
const read = (value, label, allowZero = false) => {
 const n=Number(String(value??"").trim().replace(",","."));
 if(!Number.isFinite(n)||(allowZero?n<0:n<=0)) throw new Error(label+" geçerli bir "+(allowZero?"sıfır veya pozitif":"pozitif")+" sayı olmalıdır.");
 return n;
};
const esc = value => String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export function calculateRingProcessChain(engine, input) {
 const spindleRpmCurveRaw=String(input.spindleRpmCurve??"").trim();
 const spindleRpmCurve=spindleRpmCurveRaw
  ?spindleRpmCurveRaw.split(/[;,\s]+/).filter(Boolean).map((value,index)=>read(value,"İğ devir eğrisi "+(index+1)+". nokta"))
  :[];
 if(spindleRpmCurve.length===1) throw new Error("İğ devir eğrisi için en az iki devir noktası girilmelidir.");
 const enteredSpindleRpm=read(input.spindleRpm,"İğ devri");
 const spindleRpm=spindleRpmCurve.length
  ?spindleRpmCurve.reduce((sum,value)=>sum+value,0)/spindleRpmCurve.length
  :enteredSpindleRpm;
 const twistTpm=read(input.twistTpm,"Büküm");
 const yarnCountInput=read(input.yarnCount??input.yarnTex,"İplik numarası");
 const yarnCountUnit=String(input.yarnCountUnit??"tex");
 const yarnCountConversion=engine.run("ring.count.to-tex",{value:yarnCountInput,unit:yarnCountUnit.toLowerCase()});
 const yarnTex=yarnCountConversion.value;
 const activeSpindleCount=read(input.activeSpindleCount,"Aktif iğ sayısı");
 const efficiencyPercent=read(input.efficiencyPercent,"Verim yüzdesi");
 const wastePercent=read(input.wastePercent,"Fire yüzdesi",true);
 if(!Number.isInteger(activeSpindleCount)) throw new Error("Aktif iğ sayısı tam sayı olmalıdır.");
 if(efficiencyPercent>100||wastePercent>=100) throw new Error("Verim 0–100, fire 0–100 aralığında ve fire 100'den küçük olmalıdır.");
 const common={machineSpindleCount:activeSpindleCount,activeSpindleCount,yarnTex,spindleRpm,twistTpm,fullCopNetGrams:1,targetNetKg:1,currentNetKg:0,efficiencyPercent,wastePercent};
 const delivery=engine.run("ring.production.target-plan.delivery-speed",common);
 const theoretical=engine.run("ring.production.target-plan.theoretical-kg-per-hour",common);
 const saleable=engine.run("ring.production.target-plan.saleable-kg-per-hour",common);
 // Separate theoretical output, runtime-efficiency loss and saleable-mass waste.
 const scenarioGrossKgPerHour=theoretical.value*efficiencyPercent/100;
 const efficiencyLossKgPerHour=theoretical.value-scenarioGrossKgPerHour;
 const wasteLossKgPerHour=scenarioGrossKgPerHour*wastePercent/100;
 const reconstructedSaleableKgPerHour=scenarioGrossKgPerHour-wasteLossKgPerHour;
 const productionLossBalance=Object.freeze({
  theoreticalKgPerHour:theoretical.value,scenarioGrossKgPerHour,
  efficiencyLossKgPerHour,wasteLossKgPerHour,saleableKgPerHour:saleable.value,
  reconstructedSaleableKgPerHour,totalLossKgPerHour:efficiencyLossKgPerHour+wasteLossKgPerHour,
  theoreticalKgInDuration:theoretical.value*read(input.durationHours,"Çalışma süresi"),
  grossKgInDuration:scenarioGrossKgPerHour*read(input.durationHours,"Çalışma süresi"),
  efficiencyLossKgInDuration:efficiencyLossKgPerHour*read(input.durationHours,"Çalışma süresi"),
  wasteLossKgInDuration:wasteLossKgPerHour*read(input.durationHours,"Çalışma süresi"),
  saleableKgInDuration:saleable.value*read(input.durationHours,"Çalışma süresi")
 });
 const frequency=engine.run("ring.kinematics.spindle-frequency",{spindleRpm});
 const angular=engine.run("ring.kinematics.angular-velocity",{spindleRpm});
 const reverse=engine.run("ring.reverse.required-delivery-speed",{targetKgPerHour:theoretical.value,yarnTex,spindleCount:activeSpindleCount,efficiencyPercent:100});
 const durationHours=read(input.durationHours,"Çalışma süresi");
 const duration=engine.run("ring.reverse.production-for-duration",{kgPerHour:saleable.value,durationHours});
 const sensitivityStepInput=String(input.sensitivityStepPercent??"").trim();
 let sensitivityAnalysis=null;
 const sensitivityTraces=[];
 if(sensitivityStepInput){
  const stepPercent=read(sensitivityStepInput,"Duyarlılık adımı");
  if(stepPercent>=100) throw new Error("Duyarlılık adımı yüzde 100'den küçük olmalıdır.");
  const stepFraction=stepPercent/100;
  const sensitivityCases=[
   {key:"yarnTex",label:"İplik numarası (tex)",base:yarnTex},
   {key:"spindleRpm",label:"İğ devri (dev/dak)",base:spindleRpm},
   {key:"twistTpm",label:"Büküm (TPM)",base:twistTpm}
  ];
  const rows=sensitivityCases.map(item=>{
   const lowValue=item.base*(1-stepFraction),highValue=item.base*(1+stepFraction);
   const lowInput={...common,[item.key]:lowValue};
   const highInput={...common,[item.key]:highValue};
   const lowDelivery=engine.run("ring.production.target-plan.delivery-speed",lowInput);
   const highDelivery=engine.run("ring.production.target-plan.delivery-speed",highInput);
   const lowTheoretical=engine.run("ring.production.target-plan.theoretical-kg-per-hour",lowInput);
   const highTheoretical=engine.run("ring.production.target-plan.theoretical-kg-per-hour",highInput);
   const lowSaleable=engine.run("ring.production.target-plan.saleable-kg-per-hour",lowInput);
   const highSaleable=engine.run("ring.production.target-plan.saleable-kg-per-hour",highInput);
   sensitivityTraces.push(lowDelivery,highDelivery,lowTheoretical,highTheoretical,lowSaleable,highSaleable);
   return Object.freeze({
    key:item.key,label:item.label,baseValue:item.base,lowValue,highValue,
    lowDeliverySpeedMMin:lowDelivery.value,highDeliverySpeedMMin:highDelivery.value,
    lowTheoreticalKgPerHour:lowTheoretical.value,highTheoreticalKgPerHour:highTheoretical.value,
    lowSaleableKgPerHour:lowSaleable.value,highSaleableKgPerHour:highSaleable.value,
    deliveryElasticity:(highDelivery.value-lowDelivery.value)/(2*stepFraction*delivery.value),
    theoreticalElasticity:(highTheoretical.value-lowTheoretical.value)/(2*stepFraction*theoretical.value),
    saleableElasticity:(highSaleable.value-lowSaleable.value)/(2*stepFraction*saleable.value),
    saleableDeltaKgPerHourPerPercentPoint:(highSaleable.value-lowSaleable.value)/(2*stepPercent)
   });
  });
  const combinedCases=[];
  for(const texSign of [-1,1]) for(const rpmSign of [-1,1]) for(const twistSign of [-1,1]){
   const scenarioInput={
    ...common,
    yarnTex:yarnTex*(1+texSign*stepFraction),
    spindleRpm:spindleRpm*(1+rpmSign*stepFraction),
    twistTpm:twistTpm*(1+twistSign*stepFraction)
   };
   const caseDelivery=engine.run("ring.production.target-plan.delivery-speed",scenarioInput);
   const caseTheoretical=engine.run("ring.production.target-plan.theoretical-kg-per-hour",scenarioInput);
   const caseSaleable=engine.run("ring.production.target-plan.saleable-kg-per-hour",scenarioInput);
   sensitivityTraces.push(caseDelivery,caseTheoretical,caseSaleable);
   combinedCases.push(Object.freeze({
    yarnTexChangePercent:texSign*stepPercent,
    spindleRpmChangePercent:rpmSign*stepPercent,
    twistTpmChangePercent:twistSign*stepPercent,
    deliverySpeedMMin:caseDelivery.value,
    theoreticalKgPerHour:caseTheoretical.value,
    saleableKgPerHour:caseSaleable.value,
    saleableDifferenceKgPerHour:caseSaleable.value-saleable.value,
    saleableDifferencePercent:(caseSaleable.value-saleable.value)/saleable.value*100
   }));
  }
  const combinedRates=combinedCases.map(item=>item.saleableKgPerHour);
  const minimumCombined=combinedCases.reduce((a,b)=>a.saleableKgPerHour<=b.saleableKgPerHour?a:b);
  const maximumCombined=combinedCases.reduce((a,b)=>a.saleableKgPerHour>=b.saleableKgPerHour?a:b);
  const combinedSensitivity=Object.freeze({
   cases:Object.freeze(combinedCases),
   minimumSaleableKgPerHour:Math.min(...combinedRates),
   maximumSaleableKgPerHour:Math.max(...combinedRates),
   saleableSpreadKgPerHour:Math.max(...combinedRates)-Math.min(...combinedRates),
   minimumCase:minimumCombined,maximumCase:maximumCombined,
   caseCount:combinedCases.length
  });
  const factorialTerms=[
   {key:"yarnTex",label:"İplik tex ana etkisi",factors:["yarnTex"]},
   {key:"spindleRpm",label:"İğ devri ana etkisi",factors:["spindleRpm"]},
   {key:"twistTpm",label:"Büküm ana etkisi",factors:["twistTpm"]},
   {key:"yarnTexSpindleRpm",label:"Tex × iğ devri etkileşimi",factors:["yarnTex","spindleRpm"]},
   {key:"yarnTexTwistTpm",label:"Tex × büküm etkileşimi",factors:["yarnTex","twistTpm"]},
   {key:"spindleRpmTwistTpm",label:"İğ devri × büküm etkileşimi",factors:["spindleRpm","twistTpm"]},
   {key:"threeWay",label:"Üçlü tex × iğ devri × büküm etkileşimi",factors:["yarnTex","spindleRpm","twistTpm"]}
  ];
  const decomposeFactorialResponse=responseKey=>{
   const mean=combinedCases.reduce((sum,item)=>sum+item[responseKey],0)/combinedCases.length;
   const terms=factorialTerms.map(term=>{
    const coefficient=combinedCases.reduce((sum,item)=>sum+
     term.factors.reduce((product,factor)=>product*(
      factor==="yarnTex"?Math.sign(item.yarnTexChangePercent):
      factor==="spindleRpm"?Math.sign(item.spindleRpmChangePercent):
      Math.sign(item.twistTpmChangePercent)),1)*item[responseKey],0)/combinedCases.length;
    return Object.freeze({...term,coefficient,effect:2*coefficient});
   });
   const maxAbsoluteReconstructionError=Math.max(...combinedCases.map(item=>{
    const signs={yarnTex:Math.sign(item.yarnTexChangePercent),spindleRpm:Math.sign(item.spindleRpmChangePercent),twistTpm:Math.sign(item.twistTpmChangePercent)};
    const reconstructed=mean+terms.reduce((sum,term)=>sum+term.coefficient*term.factors.reduce((product,factor)=>product*signs[factor],1),0);
    return Math.abs(item[responseKey]-reconstructed);
   }));
   return Object.freeze({mean,terms:Object.freeze(terms),maxAbsoluteReconstructionError});
  };
  const factorialEffectAnalysis=Object.freeze({
   deliverySpeed:decomposeFactorialResponse("deliverySpeedMMin"),
   theoreticalProduction:decomposeFactorialResponse("theoreticalKgPerHour"),
   saleableProduction:decomposeFactorialResponse("saleableKgPerHour"),
   interpretation:"Katsayılar sekiz köşe senaryosunun ortogonal ±1 faktöriyel ayrıştırmasıdır; etki değeri katsayının iki katıdır."
  });
  sensitivityAnalysis=Object.freeze({
   stepPercent,rows:Object.freeze(rows),combinedSensitivity,factorialEffectAnalysis,
   method:"central-finite-difference-and-full-factorial-corners",
   interpretation:"Tek değişkenli merkezî fark ve üç değişkenin sekiz birleşik ± köşe senaryosu; her durumda verim, fire ve aktif iğ sayısı sabittir."
  });
 }
 const comparisonInputs=[input.comparisonYarnCount??input.comparisonYarnTex,input.comparisonSpindleRpm,input.comparisonTwistTpm].map(value=>String(value??"").trim());
 let comparisonScenario=null;
 const comparisonTraces=[];
 if(comparisonInputs.some(Boolean)){
  if(!comparisonInputs.every(Boolean)) throw new Error("İkinci senaryo için iplik tex, iğ devri ve büküm birlikte girilmelidir.");
  const comparisonYarnCountInput=read(comparisonInputs[0],"İkinci senaryo iplik numarası");
  const comparisonYarnCountUnit=String(input.comparisonYarnCountUnit??"tex");
  const comparisonYarnCountConversion=engine.run("ring.count.to-tex",{value:comparisonYarnCountInput,unit:comparisonYarnCountUnit.toLowerCase()});
  const comparisonYarnTex=comparisonYarnCountConversion.value;
  const comparisonSpindleRpm=read(comparisonInputs[1],"İkinci senaryo iğ devri");
  const comparisonTwistTpm=read(comparisonInputs[2],"İkinci senaryo büküm");
  const comparisonInput={...common,yarnTex:comparisonYarnTex,spindleRpm:comparisonSpindleRpm,twistTpm:comparisonTwistTpm};
  const comparisonDelivery=engine.run("ring.production.target-plan.delivery-speed",comparisonInput);
  const comparisonTheoretical=engine.run("ring.production.target-plan.theoretical-kg-per-hour",comparisonInput);
  const comparisonSaleable=engine.run("ring.production.target-plan.saleable-kg-per-hour",comparisonInput);
  const comparisonDuration=engine.run("ring.reverse.production-for-duration",{kgPerHour:comparisonSaleable.value,durationHours});
  const comparisonGross=comparisonTheoretical.value*efficiencyPercent/100;
  const comparisonEfficiencyLoss=comparisonTheoretical.value-comparisonGross;
  const comparisonWasteLoss=comparisonGross*wastePercent/100;
  comparisonScenario=Object.freeze({
   yarnTex:comparisonYarnTex,spindleRpm:comparisonSpindleRpm,twistTpm:comparisonTwistTpm,
   deliverySpeedMMin:comparisonDelivery.value,theoreticalKgPerHour:comparisonTheoretical.value,
   grossKgPerHour:comparisonGross,efficiencyLossKgPerHour:comparisonEfficiencyLoss,
   wasteLossKgPerHour:comparisonWasteLoss,saleableKgPerHour:comparisonSaleable.value,
   totalNetKg:comparisonDuration.value,
   deliveryDifferenceMMin:comparisonDelivery.value-delivery.value,
   theoreticalDifferenceKgPerHour:comparisonTheoretical.value-theoretical.value,
   saleableDifferenceKgPerHour:comparisonSaleable.value-saleable.value,
   saleableDifferencePercent:(comparisonSaleable.value-saleable.value)/saleable.value*100,
   durationDifferenceKg:comparisonDuration.value-duration.value,
   theoreticalReconstructionDifferenceKgPerHour:comparisonTheoretical.value-comparisonGross-comparisonEfficiencyLoss,
   saleableReconstructionDifferenceKgPerHour:comparisonGross-comparisonWasteLoss-comparisonSaleable.value
  });
  comparisonTraces.push(comparisonYarnCountConversion,comparisonDelivery,comparisonTheoretical,comparisonSaleable,comparisonDuration);
 }
 const targetNetKgInput=String(input.targetNetKg??"").trim();
 let targetMassPlan=null;
 const targetMassTraces=[];
 if(targetNetKgInput){
  const targetNetKg=read(targetNetKgInput,"Hedef toplam net kilogram");
  const currentRateDuration=engine.run("ring.reverse.duration-for-target",{targetKg:targetNetKg,kgPerHour:saleable.value});
  targetMassPlan={targetNetKg,currentScenarioDurationHours:currentRateDuration.value,targetScenarioKgPerHour:saleable.value};
  targetMassTraces.push(currentRateDuration);
 }
 const targetKgPerHourInput=String(input.targetKgPerHour??"").trim();
 let targetSpindlePlan=null;
 const targetSpindlePlanTraces=[];
 if(targetKgPerHourInput){
  const targetKgPerHour=read(targetKgPerHourInput,"Hedef net üretim");
  const effectiveYieldPercent=efficiencyPercent*(1-wastePercent/100);
  const requiredSpindles=engine.run("ring.reverse.required-spindles",{targetKgPerHour,yarnTex,deliverySpeedMMin:delivery.value,efficiencyPercent:effectiveYieldPercent});
  const targetSpindleCount=requiredSpindles.value;
  const targetSpindleInput={...common,machineSpindleCount:targetSpindleCount,activeSpindleCount:targetSpindleCount};
  const targetCapacity=engine.run("ring.production.target-plan.saleable-kg-per-hour",targetSpindleInput);
  const targetDuration=engine.run("ring.reverse.production-for-duration",{kgPerHour:targetCapacity.value,durationHours});
  const targetNetKgInDuration=targetKgPerHour*durationHours;
  const oneFewerSpindleCapacity=targetSpindleCount>1
   ?engine.run("ring.production.target-plan.saleable-kg-per-hour",{...common,machineSpindleCount:targetSpindleCount-1,activeSpindleCount:targetSpindleCount-1})
   :null;
  targetSpindlePlan=Object.freeze({
   targetKgPerHour,effectiveYieldPercent,requiredWholeSpindles:targetSpindleCount,
   projectedNetKgPerHour:targetCapacity.value,capacityMarginKgPerHour:targetCapacity.value-targetKgPerHour,
   capacityMarginPercent:(targetCapacity.value-targetKgPerHour)/targetKgPerHour*100,
   durationHours,targetNetKgInDuration,projectedNetKgInDuration:targetDuration.value,
   durationProductionDifferenceKg:targetDuration.value-targetNetKgInDuration,
   oneFewerSpindleCapacityKgPerHour:oneFewerSpindleCapacity?.value??0,
   oneFewerSpindleBelowTarget:oneFewerSpindleCapacity===null||oneFewerSpindleCapacity.value<targetKgPerHour
  });
  if(targetMassPlan){
   const targetMassAtTargetSpindles=engine.run("ring.reverse.duration-for-target",{targetKg:targetMassPlan.targetNetKg,kgPerHour:targetCapacity.value});
   targetMassPlan={...targetMassPlan,targetSpindleCount,targetSpindleKgPerHour:targetCapacity.value,targetSpindleDurationHours:targetMassAtTargetSpindles.value,durationSavedHours:targetMassPlan.currentScenarioDurationHours-targetMassAtTargetSpindles.value};
   targetSpindlePlanTraces.push(targetMassAtTargetSpindles);
  }
  targetSpindlePlanTraces.push(requiredSpindles,targetCapacity,targetDuration,...(oneFewerSpindleCapacity?[oneFewerSpindleCapacity]:[]));
 }
 const countNm=engine.run("ring.count.convert",{value:yarnTex,fromUnit:"Tex",toUnit:"Nm"});
 const countNe=engine.run("ring.count.convert",{value:yarnTex,fromUnit:"Tex",toUnit:"Ne"});
 const nmRoundTrip=engine.run("ring.count.convert",{value:countNm.value,fromUnit:"Nm",toUnit:"Tex"});
 const neRoundTrip=engine.run("ring.count.convert",{value:countNe.value,fromUnit:"Ne",toUnit:"Tex"});
 const twistTpi=engine.run("ring.twist.tpm-to-tpi",{tpm:twistTpm});
 const twistDelivery=engine.run("ring.delivery.from-twist",{spindleRpm,twistTpm});
 const reverseTwist=engine.run("ring.twist.from-speed",{spindleRpm,deliverySpeedMMin:twistDelivery.value});
 const reverseTwistDelivery=engine.run("ring.delivery.from-twist",{spindleRpm,twistTpm:reverseTwist.value});
 const independentProduction=engine.run("ring.production.theoretical",{yarnTex,deliverySpeedMMin:delivery.value,spindleCount:activeSpindleCount});
 // Independent inch-system path: spindle rev/min ÷ turns/in = inches/min, then inches/min ÷ 39.3701 = metres/min.
 const deliveryFromTpiMMin=(spindleRpm/twistTpi.value)/39.3701;
 // Independent length-to-mass path: total metres/hour × tex (g/1000 m) ÷ 1,000,000 = kg/hour.
 const yarnLengthPerHourM=delivery.value*60*activeSpindleCount;
 const productionFromLengthKgPerHour=yarnLengthPerHourM*yarnTex/1_000_000;
 const productionFromCountSystems=Object.freeze({
  yarnLengthPerHourM,
  massFromTexKgPerHour:productionFromLengthKgPerHour,
  massFromNmKgPerHour:yarnLengthPerHourM*(1000/countNm.value)/1_000_000,
  massFromNeKgPerHour:yarnLengthPerHourM*(590.5/countNe.value)/1_000_000,
  deliveryFromTpiMMin
 });
 const rovingTexInput=String(input.rovingTex??"").trim();
 const rovingMeasuredFeedSpeedInput=String(input.rovingMeasuredFeedSpeedMMin??"").trim();
 const measuredYarnDeliverySpeedInput=String(input.measuredYarnDeliverySpeedMMin??"").trim();
 const measuredIntermediateRovingSpeedInput=String(input.measuredIntermediateRovingSpeedMMin??"").trim();
 const rovingBobbinNetGramsInput=String(input.rovingBobbinNetGrams??"").trim();
 const rovingBobbinLengthMInput=String(input.rovingBobbinLengthM??"").trim();
 const rovingBobbinCountInput=String(input.rovingBobbinCount??"").trim();
 const finalElastaneTexInput=String(input.finalElastaneTex??"").trim();
 const undraftedElastaneDtexInput=String(input.undraftedElastaneDtex??"").trim();
 const elastaneDraftRatioInput=String(input.elastaneDraftRatio??"").trim();
 const ringDiameterInput=String(input.ringDiameterMm??"").trim();
 const balloonDiameterInput=String(input.balloonMaxDiameterMm??"").trim();
 const travellerMassInput=String(input.travellerMassMg??"").trim();
 const travellerRadiusInput=String(input.travellerEffectiveRadiusMm??"").trim();
 const travellerRpmInput=String(input.travellerRpm??"").trim();
 const copGrossInput=String(input.copGrossGrams??"").trim();
 const copTareInput=String(input.copTareGrams??"").trim();
 const copCountInput=String(input.copCount??"").trim();
 let rovingBalance=null;
 let rovingBobbinBalance=null;
 let coreYarnBalance=null;
 let elastaneFeedBalance=null;
 let geometryKinematics=null;
 let travellerForce=null;
 let travellerSpeedComparison=null;
 let copPackageBalance=null;
 const rovingTraces=[];
 const coreYarnTraces=[];
 if(rovingMeasuredFeedSpeedInput&&!rovingTexInput) throw new Error("Ölçülen fitil besleme hızı için fitil tex değeri de girilmelidir.");
 if(measuredIntermediateRovingSpeedInput&&(!rovingMeasuredFeedSpeedInput||!measuredYarnDeliverySpeedInput)) throw new Error("Ara çekim hızı analizi için ölçülen fitil besleme ve iplik çıkış hızları da girilmelidir.");
 let measuredDeliveryAnalysis=null;
 if(measuredYarnDeliverySpeedInput){
  const measuredDeliverySpeedMMin=read(measuredYarnDeliverySpeedInput,"Ölçülen iplik çıkış hızı");
  const measuredDeliveryProduction=engine.run("ring.production.theoretical",{yarnTex,deliverySpeedMMin:measuredDeliverySpeedMMin,spindleCount:activeSpindleCount});
  const measuredYarnLengthPerHourM=measuredDeliverySpeedMMin*60*activeSpindleCount;
  const measuredMassFromTexKgPerHour=measuredYarnLengthPerHourM*yarnTex/1_000_000;
  const measuredMassFromNmKgPerHour=measuredYarnLengthPerHourM*(1000/countNm.value)/1_000_000;
  const measuredMassFromNeKgPerHour=measuredYarnLengthPerHourM*(590.5/countNe.value)/1_000_000;
  measuredDeliveryAnalysis=Object.freeze({
   measuredDeliverySpeedMMin,
   measuredYarnLengthPerHourM,
   deliverySpeedDifferenceMMin:measuredDeliverySpeedMMin-delivery.value,
   deliverySpeedDifferencePercent:(measuredDeliverySpeedMMin-delivery.value)/delivery.value*100,
   measuredDeliveryProductionKgPerHour:measuredDeliveryProduction.value,
   measuredDeliveryProductionDifferenceKgPerHour:measuredDeliveryProduction.value-theoretical.value,
   measuredMassFromTexKgPerHour,measuredMassFromNmKgPerHour,measuredMassFromNeKgPerHour,
   measuredTexMassClosureKgPerHour:measuredMassFromTexKgPerHour-measuredDeliveryProduction.value,
   measuredNmMassClosureKgPerHour:measuredMassFromNmKgPerHour-measuredDeliveryProduction.value,
   measuredNeMassClosureKgPerHour:measuredMassFromNeKgPerHour-measuredDeliveryProduction.value
  });
 }

 if([rovingBobbinNetGramsInput,rovingBobbinLengthMInput,rovingBobbinCountInput].some(Boolean)&&!rovingTexInput) throw new Error("Fitil bobini kütle-uzunluk hesabı için fitil tex değeri de girilmelidir.");
 if(rovingTexInput){
  const rovingTex=read(rovingTexInput,"Fitil numarası (tex)");
  const draft=engine.run("ring.roving.total-draft",{rovingTex,outputTex:yarnTex});
  const feed=engine.run("ring.roving.feed-speed",{deliverySpeedMMin:delivery.value,totalDraft:draft.value});
  const consumption=engine.run("ring.roving.consumption",{
   rovingTex,deliverySpeedMMin:delivery.value,totalDraft:draft.value,
   spindleCount:activeSpindleCount,efficiencyPercent:100,wastePercent:0
  });
  let measuredFeedAnalysis=null;
  let measuredDraftStageAnalysis=null;
  if(rovingMeasuredFeedSpeedInput){
   const measuredFeedSpeedMMin=read(rovingMeasuredFeedSpeedInput,"Ölçülen fitil besleme hızı");
   const comparisonDeliverySpeedMMin=measuredDeliveryAnalysis?.measuredDeliverySpeedMMin??delivery.value;
   const measuredDraft=comparisonDeliverySpeedMMin/measuredFeedSpeedMMin;
   const measuredConsumption=engine.run("ring.roving.consumption",{
    rovingTex,deliverySpeedMMin:comparisonDeliverySpeedMMin,totalDraft:measuredDraft,
    spindleCount:activeSpindleCount,efficiencyPercent:100,wastePercent:0
   });
   const measuredRovingLengthPerHourM=measuredFeedSpeedMMin*60*activeSpindleCount;
   const rovingNm=engine.run("ring.count.convert",{value:rovingTex,fromUnit:"Tex",toUnit:"Nm"});
   const rovingNe=engine.run("ring.count.convert",{value:rovingTex,fromUnit:"Tex",toUnit:"Ne"});
   const measuredFeedMassFromTexKgPerHour=measuredRovingLengthPerHourM*rovingTex/1_000_000;
   const measuredFeedMassFromNmKgPerHour=measuredRovingLengthPerHourM*(1000/rovingNm.value)/1_000_000;
   const measuredFeedMassFromNeKgPerHour=measuredRovingLengthPerHourM*(590.5/rovingNe.value)/1_000_000;
   const measuredOutputMassKgPerHour=measuredDeliveryAnalysis?.measuredMassFromTexKgPerHour??(comparisonDeliverySpeedMMin*60*activeSpindleCount*yarnTex/1_000_000);
   measuredFeedAnalysis=Object.freeze({
    measuredFeedSpeedMMin,measuredDraft,
    feedSpeedDifferenceMMin:measuredFeedSpeedMMin-feed.value,
    feedSpeedDifferencePercent:(measuredFeedSpeedMMin-feed.value)/feed.value*100,
    draftDifference:measuredDraft-draft.value,
    comparisonDeliverySpeedMMin,measuredRovingLengthPerHourM,
    measuredFeedImpliedConsumptionKgPerHour:measuredConsumption.value,
    measuredFeedMassFromTexKgPerHour,measuredFeedMassFromNmKgPerHour,measuredFeedMassFromNeKgPerHour,
    measuredFeedTexFormulaClosureKgPerHour:measuredFeedMassFromTexKgPerHour-measuredConsumption.value,
    measuredFeedNmFormulaClosureKgPerHour:measuredFeedMassFromNmKgPerHour-measuredConsumption.value,
    measuredFeedNeFormulaClosureKgPerHour:measuredFeedMassFromNeKgPerHour-measuredConsumption.value,
    measuredOutputMassKgPerHour,
    measuredFeedToOutputMassDifferenceKgPerHour:measuredFeedMassFromTexKgPerHour-measuredOutputMassKgPerHour,
    measuredFeedToOutputMassDifferencePercent:(measuredFeedMassFromTexKgPerHour-measuredOutputMassKgPerHour)/measuredOutputMassKgPerHour*100,
    measuredFeedMassFlowDifferenceKgPerHour:measuredConsumption.value-measuredOutputMassKgPerHour,
    measuredFeedConsumptionDifferenceKgPerHour:measuredConsumption.value-consumption.value,
    measuredProcessMassFlowDifferenceKgPerHour:measuredConsumption.value-measuredOutputMassKgPerHour
   });
   rovingTraces.push(measuredConsumption);
  }
  if(measuredIntermediateRovingSpeedInput){
   const measuredIntermediateSpeedMMin=read(measuredIntermediateRovingSpeedInput,"Ölçülen ara çekim hızı");
   const measuredFeedSpeedMMin=read(rovingMeasuredFeedSpeedInput,"Ölçülen fitil besleme hızı");
   const measuredDeliverySpeedMMin=read(measuredYarnDeliverySpeedInput,"Ölçülen iplik çıkış hızı");
   const firstStageDraft=measuredIntermediateSpeedMMin/measuredFeedSpeedMMin;
   const secondStageDraft=measuredDeliverySpeedMMin/measuredIntermediateSpeedMMin;
   const directDraft=measuredDeliverySpeedMMin/measuredFeedSpeedMMin;
   const compoundedDraft=firstStageDraft*secondStageDraft;
   measuredDraftStageAnalysis=Object.freeze({measuredFeedSpeedMMin,measuredIntermediateSpeedMMin,measuredDeliverySpeedMMin,firstStageDraft,secondStageDraft,directDraft,compoundedDraft,stageDraftClosureDifference:compoundedDraft-directDraft,stageDraftClosureRelativePercent:(compoundedDraft-directDraft)/directDraft*100});
  }
  rovingTraces.push(draft,feed,consumption);
  rovingBalance=Object.freeze({rovingTex,totalDraft:draft.value,feedSpeedMMin:feed.value,
   rovingConsumptionKgPerHour:consumption.value,yarnProductionKgPerHour:theoretical.value,
   massFlowDifferenceKgPerHour:consumption.value-theoretical.value,
   relativeDifferencePercent:theoretical.value===0?null:Math.abs(consumption.value-theoretical.value)/theoretical.value*100,
   measuredFeedAnalysis,measuredDraftStageAnalysis});
  const bobbinInputs=[rovingBobbinNetGramsInput,rovingBobbinLengthMInput,rovingBobbinCountInput];
  if(bobbinInputs.some(Boolean)){
   if(!bobbinInputs.every(Boolean)) throw new Error("Fitil bobini net kütlesi, fitil uzunluğu ve bobin adedi birlikte girilmelidir.");
   const netBobbinGrams=read(rovingBobbinNetGramsInput,"Fitil bobini net kütlesi");
   const bobbinLengthM=read(rovingBobbinLengthMInput,"Fitil bobini uzunluğu");
   const bobbinCount=read(rovingBobbinCountInput,"Fitil bobin adedi");
   if(!Number.isInteger(bobbinCount)) throw new Error("Fitil bobin adedi tam sayı olmalıdır.");
   const massFromLengthGrams=bobbinLengthM*rovingTex/1000;
   const lengthFromMassM=netBobbinGrams*1000/rovingTex;
   const totalStockNetKg=netBobbinGrams*bobbinCount/1000;
   const totalStockLengthM=bobbinLengthM*bobbinCount;
   const totalStockMassFromLengthKg=totalStockLengthM*rovingTex/1_000_000;
   const activeSpindleConsumptionGramsPerHour=consumption.value*1000/activeSpindleCount;
   const perSpindleBobbinRuntimeHours=netBobbinGrams/activeSpindleConsumptionGramsPerHour;
   const effectiveFeedSpeedMMin=measuredFeedAnalysis?.measuredFeedSpeedMMin??feed.value;
   const lengthBasedBobbinRuntimeHours=bobbinLengthM/effectiveFeedSpeedMMin/60;
   const totalStockCoverageHours=totalStockNetKg/consumption.value;
   const bobbinConsumptionPerHour=consumption.value*1000/netBobbinGrams;
   rovingBobbinBalance=Object.freeze({
    rovingTex,netBobbinGrams,bobbinLengthM,bobbinCount,massFromLengthGrams,lengthFromMassM,
    totalStockNetKg,totalStockLengthM,totalStockMassFromLengthKg,
    activeSpindleConsumptionGramsPerHour,perSpindleBobbinRuntimeHours,
    effectiveFeedSpeedMMin,lengthBasedBobbinRuntimeHours,
    runtimeClosureDifferenceHours:lengthBasedBobbinRuntimeHours-perSpindleBobbinRuntimeHours,
    totalStockCoverageHours,bobbinConsumptionPerHour,
    bobbinMassLengthClosureGrams:massFromLengthGrams-netBobbinGrams,
    stockMassLengthClosureKg:totalStockMassFromLengthKg-totalStockNetKg
   });
  }
 }
 if(finalElastaneTexInput){
  const finalElastaneTex=read(finalElastaneTexInput,"Çekim sonrası elastan tex");
  if(finalElastaneTex>=yarnTex) throw new Error("Çekim sonrası elastan tex, toplam iplik tex değerinden küçük olmalıdır.");
  const sheathTex=yarnTex-finalElastaneTex;
  const componentInput={sheathTex,finalElastaneTex,deliverySpeedMMin:delivery.value,spindleCount:activeSpindleCount,efficiencyPercent:100};
  const sheath=engine.run("ring.core-yarn.sheath-consumption",componentInput);
  const elastane=engine.run("ring.core-yarn.elastane-consumption",componentInput);
  const total=engine.run("ring.core-yarn.total-consumption",componentInput);
  const componentPercent=engine.run("ring.core-yarn.elastane-percent-from-tex",{totalYarnTex:yarnTex,finalElastaneTex});
  coreYarnTraces.push(sheath,elastane,total,componentPercent);
  coreYarnBalance=Object.freeze({finalElastaneTex,sheathTex,elastanePercent:componentPercent.value,sheathKgPerHour:sheath.value,elastaneKgPerHour:elastane.value,totalComponentKgPerHour:total.value,yarnProductionKgPerHour:theoretical.value,massFlowDifferenceKgPerHour:total.value-theoretical.value,relativeDifferencePercent:Math.abs(total.value-theoretical.value)/theoretical.value*100});
 }
 if(Boolean(undraftedElastaneDtexInput)!==Boolean(elastaneDraftRatioInput)) throw new Error("Ham elastan dtex ve elastan çekim oranı birlikte girilmelidir.");
 if(undraftedElastaneDtexInput){
  const undraftedElastaneDtex=read(undraftedElastaneDtexInput,"Beslenen elastan dtex");
  const elastaneDraftRatio=read(elastaneDraftRatioInput,"Elastan çekim oranı");
  if(elastaneDraftRatio<=1) throw new Error("Elastan çekim oranı 1'den büyük olmalıdır.");
  const undraftedTex=engine.run("ring.core-yarn.elastane-tex-from-linear-density",{value:undraftedElastaneDtex,unit:"dtex"});
  const feedSpeed=engine.run("ring.core-yarn.feed-speed",{deliverySpeedMMin:delivery.value,draftRatio:elastaneDraftRatio});
  const finalTex=engine.run("ring.core-yarn.final-elastane-from-draft",{undraftedElastaneTex:undraftedTex.value,draftRatio:elastaneDraftRatio});
  const consumption=engine.run("ring.core-yarn.elastane-feed-consumption",{elastaneDtex:undraftedElastaneDtex,feedSpeedMMin:feedSpeed.value,spindleCount:activeSpindleCount,efficiencyPercent:100});
  const enteredFinalDifference=finalElastaneTexInput?finalTex.value-read(finalElastaneTexInput,"Çekim sonrası elastan tex"):null;
  elastaneFeedBalance=Object.freeze({undraftedElastaneDtex,undraftedElastaneTex:undraftedTex.value,elastaneDraftRatio,feedSpeedMMin:feedSpeed.value,calculatedFinalElastaneTex:finalTex.value,elastaneConsumptionKgPerHour:consumption.value,enteredFinalElastaneTexDifference:enteredFinalDifference});
  coreYarnTraces.push(undraftedTex,feedSpeed,finalTex,consumption);
 }
 if(balloonDiameterInput&&!ringDiameterInput) throw new Error("Maksimum balon çapı için bilezik çapı da girilmelidir.");
 if(ringDiameterInput&&!balloonDiameterInput&&!travellerRpmInput) throw new Error("Bilezik çapı, balon çapı veya ölçülen kopça devri karşılaştırmasıyla birlikte girilmelidir.");
 if(travellerRpmInput&&!ringDiameterInput) throw new Error("Ölçülen kopça devri karşılaştırması için bilezik çapı da girilmelidir.");
 if(ringDiameterInput){
  const ringDiameterMm=read(ringDiameterInput,"Bilezik çapı");
  const ringCircumference=engine.run("ring.kinematics.circumference",{ringDiameterMm});
  if(balloonDiameterInput){
   const balloonMaxDiameterMm=read(balloonDiameterInput,"Maksimum balon çapı");
   const ringSpeed=engine.run("ring.kinematics.reference-peripheral-speed",{ringDiameterMm,spindleRpm});
   const balloonCircumference=engine.run("ring.balloon.maximum-diameter-circumference",{maxDiameterMm:balloonMaxDiameterMm});
   const balloonSpeed=engine.run("ring.balloon.boundary-peripheral-speed",{maxDiameterMm:balloonMaxDiameterMm,spindleRpm});
   const diameterRatio=balloonMaxDiameterMm/ringDiameterMm;
   geometryKinematics=Object.freeze({ringDiameterMm,balloonMaxDiameterMm,ringReferenceSpeedMPerSec:ringSpeed.value,balloonBoundarySpeedMPerMin:balloonSpeed.value,balloonBoundarySpeedMPerSec:balloonSpeed.value/60,ringCircumferenceReferenceM:ringCircumference.value,balloonBoundaryCircumferenceM:balloonCircumference.value,diameterRatio,speedRatio:balloonSpeed.value/(ringSpeed.value*60)});
   coreYarnTraces.push(ringSpeed,balloonCircumference,balloonSpeed);
  }
  if(travellerRpmInput){
   const travellerRpm=read(travellerRpmInput,"Ölçülen kopça devri");
   const spindleReferenceSpeed=engine.run("ring.kinematics.reference-peripheral-speed",{ringDiameterMm,spindleRpm});
   const travellerMeasuredSpeed=engine.run("ring.kinematics.reference-peripheral-speed",{ringDiameterMm,spindleRpm:travellerRpm});
   travellerSpeedComparison=Object.freeze({ringDiameterMm,ringCircumferenceM:ringCircumference.value,spindleRpm,measuredTravellerRpm:travellerRpm,spindleReferencePeripheralSpeedMPerSec:spindleReferenceSpeed.value,travellerMeasuredPeripheralSpeedMPerSec:travellerMeasuredSpeed.value,rpmDifference:spindleRpm-travellerRpm,peripheralSpeedDifferenceMPerSec:spindleReferenceSpeed.value-travellerMeasuredSpeed.value,relativeRpmDifferencePercent:(spindleRpm-travellerRpm)/spindleRpm*100,peripheralSpeedRatio:travellerMeasuredSpeed.value/spindleReferenceSpeed.value});
   coreYarnTraces.push(ringCircumference,spindleReferenceSpeed,travellerMeasuredSpeed);
  }
 }
 if(Boolean(copGrossInput)+Boolean(copTareInput)+Boolean(copCountInput) !== 0 && !(copGrossInput&&copTareInput&&copCountInput)) throw new Error("Dolu kop ağırlığı, boş masura darası ve kop adedi birlikte girilmelidir.");
 if(copGrossInput){
  const grossBobbinGrams=read(copGrossInput,"Dolu kop ağırlığı");
  const cardboardTubeTareGrams=read(copTareInput,"Boş masura darası",true);
  const bobbinCount=read(copCountInput,"Kop adedi");
  if(!Number.isInteger(bobbinCount)) throw new Error("Kop adedi tam sayı olmalıdır.");
  const netCop=engine.run("ring.package.net-cop-weight",{grossBobbinGrams,cardboardTubeTareGrams});
  const totalMass=engine.run("ring.package.total-net-yarn-mass",{grossBobbinGrams,cardboardTubeTareGrams,bobbinCount});
  const lengthPerCopM=netCop.value*1000/yarnTex;
  const totalLengthM=lengthPerCopM*bobbinCount;
  const calculatedLengthMassKg=totalLengthM*yarnTex/1_000_000;
  const theoreticalCopFormationMinutes=lengthPerCopM/delivery.value;
  const theoreticalCopEquivalentCount=duration.value*1000/netCop.value;
  const completedCopEquivalentCount=Math.floor(theoreticalCopEquivalentCount);
  const residualNetYarnGrams=duration.value*1000-completedCopEquivalentCount*netCop.value;
  const partialCopFillFraction=residualNetYarnGrams/netCop.value;
  const theoreticalCopEquivalentPerHour=saleable.value*1000/netCop.value;
  const netYarnPerActiveSpindleGrams=duration.value*1000/activeSpindleCount;
  const theoreticalCopEquivalentPerSpindle=theoreticalCopEquivalentCount/activeSpindleCount;
  const completedCopEquivalentPerSpindle=Math.floor(theoreticalCopEquivalentPerSpindle);
  const residualNetYarnPerSpindleGrams=netYarnPerActiveSpindleGrams-completedCopEquivalentPerSpindle*netCop.value;
  const partialCopFillPerSpindle=residualNetYarnPerSpindleGrams/netCop.value;
  const measuredCopEquivalentCount=totalMass.value*1000/netCop.value;
  const packageNetMassPerActiveSpindleGrams=totalMass.value*1000/activeSpindleCount;
  const packageCopEquivalentPerActiveSpindle=measuredCopEquivalentCount/activeSpindleCount;
  const packageVsProductionPerSpindleDifferenceGrams=packageNetMassPerActiveSpindleGrams-netYarnPerActiveSpindleGrams;
  const copPackageBalanceClosures=Object.freeze({
   copCountMassReconstructionGrams:bobbinCount*netCop.value-totalMass.value*1000,
   measuredCopEquivalentCountDifference:measuredCopEquivalentCount-bobbinCount,
   lengthToPackageMassDifferenceKg:calculatedLengthMassKg-totalMass.value,
   packageVsDurationMassDifferenceKg:totalMass.value-duration.value,
   perSpindlePackageMassReconstructionGrams:packageNetMassPerActiveSpindleGrams*activeSpindleCount-totalMass.value*1000,
   perSpindleProductionMassDifferenceGrams:packageVsProductionPerSpindleDifferenceGrams*activeSpindleCount-(totalMass.value-duration.value)*1000
  });
  copPackageBalance=Object.freeze({grossBobbinGrams,cardboardTubeTareGrams,bobbinCount,netCopGrams:netCop.value,totalNetMassKg:totalMass.value,lengthPerCopM,totalLengthM,calculatedLengthMassKg,theoreticalCopFormationMinutes,theoreticalCopFormationHours:theoreticalCopFormationMinutes/60,theoreticalCopEquivalentCount,completedCopEquivalentCount,residualNetYarnGrams,partialCopFillFraction,theoreticalCopEquivalentPerHour,activeSpindleCount,netYarnPerActiveSpindleGrams,theoreticalCopEquivalentPerSpindle,completedCopEquivalentPerSpindle,residualNetYarnPerSpindleGrams,partialCopFillPerSpindle,productionDurationNetKg:duration.value,massDifferenceKg:totalMass.value-duration.value,relativeMassDifferencePercent:duration.value===0?null:Math.abs(totalMass.value-duration.value)/duration.value*100,measuredCopEquivalentCount,packageNetMassPerActiveSpindleGrams,packageCopEquivalentPerActiveSpindle,packageVsProductionPerSpindleDifferenceGrams,copPackageBalanceClosures});
  coreYarnTraces.push(netCop,totalMass);
 }
 if(Boolean(travellerMassInput)!==Boolean(travellerRadiusInput)) throw new Error("Kopça kütlesi ve etkin dönme yarıçapı birlikte girilmelidir.");
 if(travellerMassInput){
  const travellerMassMg=read(travellerMassInput,"Kopça kütlesi");
  const effectiveRadiusMm=read(travellerRadiusInput,"Kopça etkin dönme yarıçapı");
  const acceleration=engine.run("ring.kinematics.centripetal-acceleration",{effectiveRadiusMm,spindleRpm});
  const force=engine.run("ring.kinematics.ideal-traveller-centripetal-force",{travellerMassMg,effectiveRadiusMm,spindleRpm});
  travellerForce=Object.freeze({travellerMassMg,effectiveRadiusMm,centripetalAccelerationMPerSec2:acceleration.value,idealCentripetalForceN:force.value,idealCentripetalForceMilliN:force.value*1000});
  coreYarnTraces.push(acceleration,force);
 }
 const traces=[yarnCountConversion,delivery,theoretical,saleable,frequency,angular,reverse,duration,...sensitivityTraces,...comparisonTraces,...targetSpindlePlanTraces,...targetMassTraces,countNm,countNe,nmRoundTrip,neRoundTrip,twistTpi,twistDelivery,reverseTwist,reverseTwistDelivery,independentProduction,...rovingTraces,...coreYarnTraces];
 const difference=delivery.value-reverse.value;
 const relativeDifferencePercent=reverse.value===0?0:Math.abs(difference)/reverse.value*100;
 const processChainClosure=Object.freeze({
  deliverySpeedMMin:delivery.value,
  deliveryFromTpmMMin:twistDelivery.value,
  deliveryFromTpiMMin:deliveryFromTpiMMin,
  tpmSpeedDifferenceMMin:twistDelivery.value-delivery.value,
  tpiSpeedDifferenceMMin:deliveryFromTpiMMin-delivery.value,
  theoreticalKgPerHour:theoretical.value,
  theoreticalFromTexKgPerHour:productionFromCountSystems.massFromTexKgPerHour,
  theoreticalFromNmKgPerHour:productionFromCountSystems.massFromNmKgPerHour,
  theoreticalFromNeKgPerHour:productionFromCountSystems.massFromNeKgPerHour,
  theoreticalMassInDurationKg:theoretical.value*durationHours,
  lengthMassFromTexInDurationKg:productionFromCountSystems.massFromTexKgPerHour*durationHours,
  lengthMassFromNmInDurationKg:productionFromCountSystems.massFromNmKgPerHour*durationHours,
  lengthMassFromNeInDurationKg:productionFromCountSystems.massFromNeKgPerHour*durationHours,
  grossMassInDurationKg:productionLossBalance.grossKgInDuration,
  efficiencyLossMassInDurationKg:productionLossBalance.efficiencyLossKgInDuration,
  wasteLossMassInDurationKg:productionLossBalance.wasteLossKgInDuration,
  saleableMassInDurationKg:productionLossBalance.saleableKgInDuration,
  durationFormulaNetMassKg:duration.value,
  rateTimesDurationNetMassKg:saleable.value*durationHours,
  netDurationClosureDifferenceKg:duration.value-saleable.value*durationHours,
  texDurationMassClosureDifferenceKg:productionFromCountSystems.massFromTexKgPerHour*durationHours-productionLossBalance.theoreticalKgInDuration,
  nmDurationMassClosureDifferenceKg:productionFromCountSystems.massFromNmKgPerHour*durationHours-productionLossBalance.theoreticalKgInDuration,
  neDurationMassClosureDifferenceKg:productionFromCountSystems.massFromNeKgPerHour*durationHours-productionLossBalance.theoreticalKgInDuration
 });
 const closure=Object.freeze({
  nmTexDifference:nmRoundTrip.value-yarnTex,
  neTexDifference:neRoundTrip.value-yarnTex,
  twistDeliveryDifference:twistDelivery.value-delivery.value,
  reverseTwistDifference:reverseTwist.value-twistTpm,
  twistRoundTripDeliveryDifference:reverseTwistDelivery.value-twistDelivery.value,
  theoreticalProductionDifference:independentProduction.value-theoretical.value,
  processTpmSpeedClosureMMin:processChainClosure.tpmSpeedDifferenceMMin,
  processTpiSpeedClosureMMin:processChainClosure.tpiSpeedDifferenceMMin,
  processNetDurationClosureKg:processChainClosure.netDurationClosureDifferenceKg,
  processTexDurationMassClosureKg:processChainClosure.texDurationMassClosureDifferenceKg,
  processNmDurationMassClosureKg:processChainClosure.nmDurationMassClosureDifferenceKg,
  processNeDurationMassClosureKg:processChainClosure.neDurationMassClosureDifferenceKg,
  tpiDeliveryDifferenceMMin:deliveryFromTpiMMin-delivery.value,
  lengthToMassTexDifferenceKgPerHour:productionFromLengthKgPerHour-theoretical.value,
  lengthToMassNmDifferenceKgPerHour:productionFromCountSystems.massFromNmKgPerHour-theoretical.value,
  lengthToMassNeDifferenceKgPerHour:productionFromCountSystems.massFromNeKgPerHour-theoretical.value,
  productionLossSaleableReconstructionKgPerHour:productionLossBalance.reconstructedSaleableKgPerHour-saleable.value,
  productionLossHourlyClosureKgPerHour:productionLossBalance.theoreticalKgPerHour-productionLossBalance.efficiencyLossKgPerHour-productionLossBalance.wasteLossKgPerHour-productionLossBalance.saleableKgPerHour,
  productionLossDurationClosureKg:productionLossBalance.theoreticalKgInDuration-productionLossBalance.efficiencyLossKgInDuration-productionLossBalance.wasteLossKgInDuration-productionLossBalance.saleableKgInDuration,
  comparisonTheoreticalReconstructionKgPerHour:comparisonScenario?.theoreticalReconstructionDifferenceKgPerHour??0,
  comparisonSaleableReconstructionKgPerHour:comparisonScenario?.saleableReconstructionDifferenceKgPerHour??0,
  ...(rovingBalance?{rovingMassFlowDifferenceKgPerHour:rovingBalance.massFlowDifferenceKgPerHour,...(rovingBobbinBalance?{rovingBobbinMassLengthClosureGrams:rovingBobbinBalance.bobbinMassLengthClosureGrams,rovingBobbinStockMassLengthClosureKg:rovingBobbinBalance.stockMassLengthClosureKg}:{}),...(rovingBalance.measuredFeedAnalysis?{rovingMeasuredFeedSpeedDifferenceMMin:rovingBalance.measuredFeedAnalysis.feedSpeedDifferenceMMin,rovingMeasuredDraftDifference:rovingBalance.measuredFeedAnalysis.draftDifference,rovingMeasuredFeedMassFlowDifferenceKgPerHour:rovingBalance.measuredFeedAnalysis.measuredFeedMassFlowDifferenceKgPerHour}:{})}:{}),
  ...(coreYarnBalance?{coreYarnMassFlowDifferenceKgPerHour:coreYarnBalance.massFlowDifferenceKgPerHour}:{}),
  ...(elastaneFeedBalance&&elastaneFeedBalance.enteredFinalElastaneTexDifference!==null?{elastaneFinalTexDifference:elastaneFeedBalance.enteredFinalElastaneTexDifference}:{}),
  ...(geometryKinematics?{ringBalloonSpeedRatioDifference:geometryKinematics.speedRatio-geometryKinematics.diameterRatio}:{}),
  ...(travellerForce?{travellerForceReconstructionN:travellerForce.idealCentripetalForceN-(travellerForce.travellerMassMg/1_000_000)*travellerForce.centripetalAccelerationMPerSec2}:{}),
  ...(travellerSpeedComparison?{travellerPeripheralSpeedReconstructionMPerSec:travellerSpeedComparison.spindleReferencePeripheralSpeedMPerSec-travellerSpeedComparison.travellerMeasuredPeripheralSpeedMPerSec-travellerSpeedComparison.peripheralSpeedDifferenceMPerSec}:{}),
  ...(copPackageBalance?{copCountMassReconstructionGrams:copPackageBalance.copPackageBalanceClosures.copCountMassReconstructionGrams,measuredCopEquivalentCountDifference:copPackageBalance.copPackageBalanceClosures.measuredCopEquivalentCountDifference,copPackageLengthMassDifferenceKg:copPackageBalance.calculatedLengthMassKg-copPackageBalance.totalNetMassKg,copPackageVsDurationMassDifferenceKg:copPackageBalance.copPackageBalanceClosures.packageVsDurationMassDifferenceKg,packageVsProductionPerSpindleDifferenceGrams:copPackageBalance.copPackageBalanceClosures.perSpindleProductionMassDifferenceGrams,copEquivalentMassReconstructionGrams:copPackageBalance.completedCopEquivalentCount*copPackageBalance.netCopGrams+copPackageBalance.residualNetYarnGrams-copPackageBalance.productionDurationNetKg*1000,copPartialFillReconstruction:copPackageBalance.partialCopFillFraction-copPackageBalance.residualNetYarnGrams/copPackageBalance.netCopGrams,copPerSpindleMassReconstructionGrams:copPackageBalance.netYarnPerActiveSpindleGrams*copPackageBalance.activeSpindleCount-copPackageBalance.productionDurationNetKg*1000,copPerSpindleEquivalentReconstruction:copPackageBalance.theoreticalCopEquivalentPerSpindle*copPackageBalance.activeSpindleCount-copPackageBalance.theoreticalCopEquivalentCount,copPerSpindleResidualReconstructionGrams:copPackageBalance.completedCopEquivalentPerSpindle*copPackageBalance.netCopGrams+copPackageBalance.residualNetYarnPerSpindleGrams-copPackageBalance.netYarnPerActiveSpindleGrams}:{}),
  ...(targetSpindlePlan?{targetDurationProductionDifferenceKg:targetSpindlePlan.durationProductionDifferenceKg,targetOneFewerSpindleBoundarySatisfied:targetSpindlePlan.oneFewerSpindleBelowTarget?1:0}:{}),
  ...(targetMassPlan?{targetMassDurationReconstructionHours:targetMassPlan.currentScenarioDurationHours-targetMassPlan.targetNetKg/targetMassPlan.targetScenarioKgPerHour,targetMassSpindleDurationReconstructionHours:targetMassPlan.targetSpindleDurationHours===undefined?null:targetMassPlan.targetSpindleDurationHours-targetMassPlan.targetNetKg/targetMassPlan.targetSpindleKgPerHour}:{})
 });
 return Object.freeze({result:Object.freeze({
  deliverySpeedMMin:delivery.value,theoreticalKgPerHour:theoretical.value,
  saleableKgPerHour:saleable.value,spindleFrequencyHz:frequency.value,
  angularVelocityRadPerSec:angular.value,reverseDeliverySpeedMMin:reverse.value,
  consistencyDifferenceMMin:difference,consistencyRelativePercent:relativeDifferencePercent,
  yarnNm:countNm.value,yarnNe:countNe.value,nmRoundTripTex:nmRoundTrip.value,neRoundTripTex:neRoundTrip.value,
  twistTpi:twistTpi.value,twistDeliverySpeedMMin:twistDelivery.value,reverseTwistTpm:reverseTwist.value,
  reverseTwistDeliverySpeedMMin:reverseTwistDelivery.value,independentTheoreticalKgPerHour:independentProduction.value,productionFromCountSystems,processChainClosure,closure,
  durationHours,totalNetKg:duration.value,productionLossBalance,comparisonScenario,sensitivityAnalysis,targetSpindlePlan,targetMassPlan,activeSpindleCount,yarnTex,spindleRpm,enteredSpindleRpm,spindleRpmCurve:Object.freeze(spindleRpmCurve),twistTpm,efficiencyPercent,wastePercent,rovingBalance,rovingBobbinBalance,measuredDeliveryAnalysis,coreYarnBalance,elastaneFeedBalance,geometryKinematics,travellerForce,travellerSpeedComparison,copPackageBalance
 }),traces:Object.freeze(traces)});
}

export function renderRingProcessEngineeringScreen(engine, app) {
 app.innerHTML=`
 <section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · PROSES MÜHENDİSLİĞİ</p><h2>Ring proses zinciri ve hesap tutarlılığı</h2></div><span class="pill">Birleşik hesap</span></div>
  <p class="intro">İğ devri, büküm, iplik numarası ve aktif iğ sayısından çıkış hızını ve teorik üretimi birlikte hesaplayın. İplik numarasını Ne, Nm, tex veya dtex girebilirsiniz; hesaplamalar önce ortak tex birimine dönüştürülür.</p>
  <form id="ring-process-form" novalidate>
   <fieldset><legend>1. İplik ve ring çalışma girdileri</legend><div class="grid">
    <label>İplik numarası<input name="yarnCount" inputmode="decimal" placeholder="Örn. Ne 30" required></label>
     <label>İplik numarası birimi<select name="yarnCountUnit"><option value="Ne" selected>Ne</option><option value="Nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></label>
    <label>Fitil numarası (tex · isteğe bağlı)<input name="rovingTex" inputmode="decimal" placeholder="Doğrulanmış fitil tex değeri"></label>
    <label>Ölçülen iplik çıkış hızı (m/dak · isteğe bağlı)<input name="measuredYarnDeliverySpeedMMin" inputmode="decimal" placeholder="Ölçülmüş çıkış hızı"></label>
    <label>Ölçülen ara çekim hızı (m/dak · isteğe bağlı)<input name="measuredIntermediateRovingSpeedMMin" inputmode="decimal" placeholder="Ölçülmüş ara hız"></label>
    <label>Ölçülen fitil besleme hızı (m/dak · isteğe bağlı)<input name="rovingMeasuredFeedSpeedMMin" inputmode="decimal" placeholder="Ölçülmüş besleme hızı"></label>
    <label>Fitil bobini net kütlesi (g · isteğe bağlı)<input name="rovingBobbinNetGrams" inputmode="decimal" placeholder="Tartılmış net fitil kütlesi"></label>
    <label>Fitil bobini uzunluğu (m · isteğe bağlı)<input name="rovingBobbinLengthM" inputmode="decimal" placeholder="Ölçülmüş / doğrulanmış uzunluk"></label>
    <label>Fitil bobin adedi (isteğe bağlı)<input name="rovingBobbinCount" inputmode="numeric" placeholder="Mevcut bobin adedi"></label>
    <label>Çekim sonrası elastan (tex · isteğe bağlı)<input name="finalElastaneTex" inputmode="decimal" placeholder="Ölçülen / doğrulanmış nihai tex"></label>
    <label>Beslenen ham elastan (dtex · isteğe bağlı)<input name="undraftedElastaneDtex" inputmode="decimal" placeholder="Bobin/filament dtex"></label>
    <label>Elastan çekim oranı (· isteğe bağlı)<input name="elastaneDraftRatio" inputmode="decimal" placeholder="Doğrulanmış çekim oranı"></label>
    <label>Bilezik çapı (mm · isteğe bağlı)<input name="ringDiameterMm" inputmode="decimal" placeholder="Ölçüm / teknik doküman"></label>
    <label>Maksimum balon çapı (mm · isteğe bağlı)<input name="balloonMaxDiameterMm" inputmode="decimal" placeholder="Ölçüm / teknik doküman"></label>
    <label>Kopça kütlesi (mg · isteğe bağlı)<input name="travellerMassMg" inputmode="decimal" placeholder="Ölçülmüş / doğrulanmış kütle"></label>
    <label>Kopça etkin dönme yarıçapı (mm · isteğe bağlı)<input name="travellerEffectiveRadiusMm" inputmode="decimal" placeholder="Doğrulanmış etkin yarıçap"></label>
    <label>Ölçülen kopça devri (dev/dak · isteğe bağlı)<input name="travellerRpm" inputmode="decimal" placeholder="Harici ölçüm / doğrulanmış veri"></label>
    <label>Dolu kop ağırlığı (g · isteğe bağlı)<input name="copGrossGrams" inputmode="decimal" placeholder="Tartılmış dolu kop"></label>
    <label>Boş masura darası (g · isteğe bağlı)<input name="copTareGrams" inputmode="decimal" placeholder="Tartılmış boş masura"></label>
    <label>Kop adedi (isteğe bağlı)<input name="copCount" inputmode="numeric" placeholder="Tartılan kop adedi"></label>
    <label>İğ devri (dev/dak)<input name="spindleRpm" inputmode="decimal" placeholder="Referans iğ devri" required></label>
    <label>Büküm (tur/metre · TPM)<input name="twistTpm" inputmode="decimal" placeholder="TPM" required></label>
    <label>Aktif iğ sayısı<input name="activeSpindleCount" inputmode="numeric" placeholder="Aktif iğ sayısı" required></label>
   </div>
    <label>İğ Devir Eğrisi · ölçülen devir noktaları (dev/dak)<textarea name="spindleRpmCurve" rows="2" placeholder="Örn. 8000, 10500, 12000, 11500"></textarea></label>
    <p class="hint">İsteğe bağlıdır. Ölçülmüş devir noktalarını virgül, noktalı virgül veya boşlukla ayırarak girin. Eğri girildiğinde bu noktaların aritmetik ortalaması iğ devri olarak bütün üretim ve proses hesaplarına aktarılır; boş bırakılırsa yukarıdaki referans iğ devri kullanılır. Bu alan makine ayarı önermez.</p>
   </fieldset>
   <fieldset><legend>2. Teorik üretim senaryosu</legend><div class="grid">
    <label>Verim (%)<input name="efficiencyPercent" inputmode="decimal" placeholder="Kullanıcı senaryosu" required></label>
    <label>Fire (%)<input name="wastePercent" inputmode="decimal" value="0" required></label>
    <label>Senaryo süresi (saat)<input name="durationHours" inputmode="decimal" placeholder="Hesaplanacak süre" required></label>
    <label>Hedef net üretim (kg/saat · isteğe bağlı)<input name="targetKgPerHour" inputmode="decimal" placeholder="Hedefe göre aktif iğ sayısı"></label>
    <label>Hedef toplam net üretim (kg · isteğe bağlı)<input name="targetNetKg" inputmode="decimal" placeholder="Hedef toplam iplik miktarı"></label>
   </div><p class="hint">Verim ve fire ölçülmüş değer olmak zorunda değildir; senaryo girdisidir. Makineye ait varsayılan oran kullanılmaz. Hedef net üretim girilirse gerekli tam iğ sayısı, verim × (1 − fire) birleşik net verim senaryosuyla ters çözülür ve aynı verim/fire girdileriyle yeniden doğrulanır.</p></fieldset>
   <fieldset><legend>3. RING parametre duyarlılık analizi (isteğe bağlı)</legend><div class="grid">
    <label>Tek değişkenli değişim adımı (%)<input name="sensitivityStepPercent" inputmode="decimal" placeholder="Kullanıcı belirler · ör. 1"></label>
   </div><p class="hint">Girilen yüzde kadar iplik tex, iğ devri ve büküm ayrı ayrı hem azaltılır hem artırılır. Her değişken tek başına değiştirilir; diğer girdiler sabit kalır. Merkezî sonlu farkla çıkış hızı, teorik/net üretim duyarlılığı hesaplanır. Bu yüzde yalnızca matematiksel analiz adımıdır, makine toleransı veya çalışma aralığı değildir.</p></fieldset>
   <fieldset><legend>3. İkinci RING senaryosu karşılaştırması (isteğe bağlı)</legend><div class="grid">
    <label>İkinci senaryo iplik numarası<input name="comparisonYarnCount" inputmode="decimal" placeholder="Örn. Ne 30"></label>
     <label>İkinci senaryo numara birimi<select name="comparisonYarnCountUnit"><option value="Ne" selected>Ne</option><option value="Nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></label>
    <label>İkinci senaryo iğ devri (dev/dak)<input name="comparisonSpindleRpm" inputmode="decimal" placeholder="Karşılaştırma RPM değeri"></label>
    <label>İkinci senaryo büküm (TPM)<input name="comparisonTwistTpm" inputmode="decimal" placeholder="Karşılaştırma TPM değeri"></label>
   </div><p class="hint">İplik numarası ve birimi ile iğ devri ve büküm birlikte girilmelidir. Aktif iğ sayısı, verim, fire ve çalışma süresi ilk senaryoyla aynı tutulur; ikinci senaryonun çıkış hızı, teorik/net üretimi ve kilogram farkları hesaplanır. Bu yalnızca matematiksel senaryo karşılaştırmasıdır; makine ayarı veya çalışma önerisi değildir.</p></fieldset>
   <button class="primary" type="submit">Proses zincirini hesapla ve doğrula</button>
   <p id="ring-process-error" class="error" role="alert" hidden></p>
  </form>
  <section id="ring-process-result" class="results" aria-live="polite" hidden></section>
  <p class="disclaimer">Ölçülen kopça devri girilirse bu ölçümün bilezik çapındaki çevresel hız karşılığı iğ referans hızıyla karşılaştırılır; devir farkı gerçek kayma, kopça gecikmesi veya gerilim modeli değildir. Kopça kütlesi ve etkin dönme yarıçapı birlikte girilirse F=m·r·ω² ile ideal noktasal kütle modeli hesaplanır; bu değer gerçek kopça hızı, temas kuvveti, iplik gerilimi veya makine çalışma limiti değildir. Dolu kop, boş masura darası ve kop adedi birlikte girilirse net kop kütlesi, toplam paket kütlesi ve tex üzerinden teorik iplik uzunluğu hesaplanır. Paket kütlesi girilen çalışma süresinin senaryolu net üretimiyle karşılaştırılır; bu fark paketleme/fire ölçümü veya kalite kabul sonucu değildir. Bilezik ve balon çapı girilirse yalnızca nominal dairesel geometriden türetilen referans çevresel hızlar karşılaştırılır; bunlar gerçek kopça/ iplik hızı veya balon kararlılığı değildir. Balon çapı için bilezik çapı da gereklidir; bilezik çapı tek başına yalnızca ölçülen kopça devri karşılaştırmasında kullanılabilir. Çıkış hızı = iğ devri / büküm bağıntısı nominal teorik yaklaşımdır; gerçek büküm kopçanın dönüşüyle oluşur ve kopça gecikmesi bu hesapta ayrıca modellenmez. Üretim, tex doğrusal yoğunluğu ve aktif iğ sayısına dayanır. Bu ekran kopça gerçek hızı, makine kapasite limiti, kalite sonucu veya üretim garantisi çıkarmaz. Rieter modeline özgü değerler kullanıcı tarafından doğrulanmalıdır.</p>
 </section>`;
 const form=app.querySelector("#ring-process-form"),error=app.querySelector("#ring-process-error"),output=app.querySelector("#ring-process-result");
 form.addEventListener("submit",event=>{
  event.preventDefault();error.hidden=true;output.hidden=true;
  try{
   const calc=calculateRingProcessChain(engine,Object.fromEntries(new FormData(form).entries())),r=calc.result;
   const consistent=r.consistencyRelativePercent<1e-9;
   output.innerHTML=`
    <div class="result-heading"><div><p class="eyebrow">BİRLEŞİK MÜHENDİSLİK SONUCU</p><h3>Ring proses hesap özeti</h3></div><span class="pill">${consistent?"Ters hesap tutarlı":"Kontrol gerekli"}</span></div>
    <div class="results-grid">
     <article class="metric featured"><span>Hesaplanan çıkış hızı</span><strong>${fmt(r.deliverySpeedMMin)} m/dak</strong><small>İğ devri / büküm</small></article>
     <article class="metric"><span>Teorik üretim</span><strong>${fmt(r.theoreticalKgPerHour)} kg/saat</strong><small>Verim ve fire öncesi</small></article>
     <article class="metric"><span>Senaryolu net üretim</span><strong>${fmt(r.saleableKgPerHour)} kg/saat</strong><small>Verim ve fire sonrası</small></article>
     <article class="metric"><span>Girilen süre için net miktar</span><strong>${fmt(r.totalNetKg)} kg</strong><small>${fmt(r.durationHours)} saat</small></article>
     <article class="metric"><span>Verim kaynaklı teorik kayıp</span><strong>${fmt(r.productionLossBalance.efficiencyLossKgPerHour)} kg/saat</strong><small>${fmt(r.productionLossBalance.efficiencyLossKgInDuration)} kg / ${fmt(r.durationHours)} saat</small></article>
     <article class="metric"><span>Fire/kayıp kaynaklı net kütle farkı</span><strong>${fmt(r.productionLossBalance.wasteLossKgPerHour)} kg/saat</strong><small>${fmt(r.productionLossBalance.wasteLossKgInDuration)} kg / ${fmt(r.durationHours)} saat</small></article>
     <article class="metric"><span>Teorik brüt üretim</span><strong>${fmt(r.productionLossBalance.scenarioGrossKgPerHour)} kg/saat</strong><small>Verim uygulandıktan sonra, fire öncesi</small></article>${r.sensitivityAnalysis?('<article class="metric"><span>Birleşik üç parametre duyarlılığı</span><strong>'+fmt(r.sensitivityAnalysis.combinedSensitivity.minimumSaleableKgPerHour)+' – '+fmt(r.sensitivityAnalysis.combinedSensitivity.maximumSaleableKgPerHour)+' kg/saat</strong><small>8 köşe senaryosu · net üretim yayılımı '+fmt(r.sensitivityAnalysis.combinedSensitivity.saleableSpreadKgPerHour)+' kg/saat</small></article>'+r.sensitivityAnalysis.combinedSensitivity.cases.map((item,index)=>'<article class="metric"><span>Birleşik senaryo '+(index+1)+'</span><strong>'+fmt(item.saleableKgPerHour)+' kg/saat net</strong><small>Tex '+(item.yarnTexChangePercent>0?"+":"")+fmt(item.yarnTexChangePercent)+'% · RPM '+(item.spindleRpmChangePercent>0?"+":"")+fmt(item.spindleRpmChangePercent)+'% · TPM '+(item.twistTpmChangePercent>0?"+":"")+fmt(item.twistTpmChangePercent)+'% · baz farka '+fmt(item.saleableDifferenceKgPerHour)+' kg/saat</small></article>').join("")+r.sensitivityAnalysis.factorialEffectAnalysis.saleableProduction.terms.map(term=>'<article class="metric"><span>'+esc(term.label)+'</span><strong>Etki: '+fmt(term.effect)+' kg/saat</strong><small>Faktöriyel katsayı: '+fmt(term.coefficient)+' kg/saat</small></article>').join("")+'<article class="metric"><span>Faktöriyel model kapanış farkı</span><strong>'+fmt(r.sensitivityAnalysis.factorialEffectAnalysis.saleableProduction.maxAbsoluteReconstructionError)+' kg/saat</strong><small>Sekiz köşe senaryosunun ayrıştırmadan geri kurulması</small></article>'+r.sensitivityAnalysis.rows.map(row=>'<article class="metric"><span>'+esc(row.label)+' duyarlılığı</span><strong>Net üretim esnekliği: '+fmt(row.saleableElasticity)+'</strong><small>±'+fmt(r.sensitivityAnalysis.stepPercent)+'% giriş değişiminde net üretim: '+fmt(row.lowSaleableKgPerHour)+' – '+fmt(row.highSaleableKgPerHour)+' kg/saat · yüzde puan başına '+fmt(row.saleableDeltaKgPerHourPerPercentPoint)+' kg/saat</small></article>').join("")):""}<span>'+esc(row.label)+' duyarlılığı</span><strong>Net üretim esnekliği: '+fmt(row.saleableElasticity)+'</strong><small>±'+fmt(r.sensitivityAnalysis.stepPercent)+'% giriş değişiminde net üretim: '+fmt(row.lowSaleableKgPerHour)+' – '+fmt(row.highSaleableKgPerHour)+' kg/saat · yüzde puan başına '+fmt(row.saleableDeltaKgPerHourPerPercentPoint)+' kg/saat</small></article>').join(""):""}${r.comparisonScenario?('<article class="metric"><span>İkinci senaryo çıkış hızı</span><strong>'+fmt(r.comparisonScenario.deliverySpeedMMin)+' m/dak</strong><small>Fark: '+fmt(r.comparisonScenario.deliveryDifferenceMMin)+' m/dak</small></article><article class="metric"><span>İkinci senaryo teorik üretim</span><strong>'+fmt(r.comparisonScenario.theoreticalKgPerHour)+' kg/saat</strong><small>Fark: '+fmt(r.comparisonScenario.theoreticalDifferenceKgPerHour)+' kg/saat</small></article><article class="metric"><span>İkinci senaryo net üretim</span><strong>'+fmt(r.comparisonScenario.saleableKgPerHour)+' kg/saat</strong><small>Fark: '+fmt(r.comparisonScenario.saleableDifferenceKgPerHour)+' kg/saat ('+fmt(r.comparisonScenario.saleableDifferencePercent)+'%)</small></article><article class="metric"><span>İkinci senaryo süre net miktarı</span><strong>'+fmt(r.comparisonScenario.totalNetKg)+' kg</strong><small>İlk senaryoya göre fark: '+fmt(r.comparisonScenario.durationDifferenceKg)+' kg</small></article>'):""}${r.targetMassPlan?('<article class="metric"><span>Hedef toplam kg için mevcut senaryo süresi</span><strong>'+fmt(r.targetMassPlan.currentScenarioDurationHours)+' saat</strong><small>'+fmt(r.targetMassPlan.targetNetKg)+' kg · '+fmt(r.targetMassPlan.targetScenarioKgPerHour)+' kg/saat net üretim</small></article>')+(r.targetMassPlan.targetSpindleDurationHours!==undefined?'<article class="metric"><span>Hedef iğ planıyla gereken süre</span><strong>'+fmt(r.targetMassPlan.targetSpindleDurationHours)+' saat</strong><small>Süre farkı: '+fmt(r.targetMassPlan.durationSavedHours)+' saat</small></article>':''):""}${r.targetSpindlePlan?('<article class="metric"><span>Hedef için gereken aktif iğ</span><strong>'+fmt(r.targetSpindlePlan.requiredWholeSpindles)+' iğ</strong><small>Hedef: '+fmt(r.targetSpindlePlan.targetKgPerHour)+' kg/saat net</small></article><article class="metric"><span>Gerekli iğ sayısıyla senaryolu kapasite</span><strong>'+fmt(r.targetSpindlePlan.projectedNetKgPerHour)+' kg/saat</strong><small>Hedef üzeri fark: '+fmt(r.targetSpindlePlan.capacityMarginKgPerHour)+' kg/saat ('+fmt(r.targetSpindlePlan.capacityMarginPercent)+'%)</small></article><article class="metric"><span>Hedef sürede net üretim</span><strong>'+fmt(r.targetSpindlePlan.projectedNetKgInDuration)+' kg</strong><small>Hedef: '+fmt(r.targetSpindlePlan.targetNetKgInDuration)+' kg · fark: '+fmt(r.targetSpindlePlan.durationProductionDifferenceKg)+' kg</small></article><article class="metric"><span>Bir iğ eksik senaryosu</span><strong>'+fmt(r.targetSpindlePlan.oneFewerSpindleCapacityKgPerHour)+' kg/saat</strong><small>'+(r.targetSpindlePlan.oneFewerSpindleBelowTarget?'Hedefin altında':'Hedef sınırı doğrulanamadı')+'</small></article>'):""}
     ${r.geometryKinematics?`<article class="metric"><span>Bilezik çapında referans hız</span><strong>${fmt(r.geometryKinematics.ringReferenceSpeedMPerSec)} m/s</strong></article><article class="metric"><span>Balon maksimum çap sınırında hız</span><strong>${fmt(r.geometryKinematics.balloonBoundarySpeedMPerSec)} m/s</strong></article><article class="metric"><span>Balon / bilezik çap oranı</span><strong>${fmt(r.geometryKinematics.diameterRatio)}</strong></article><article class="metric"><span>Çevresel hız oranı</span><strong>${fmt(r.geometryKinematics.speedRatio)}</strong><small>İdeal dairesel geometri oranı</small></article>`:""}
     ${r.travellerSpeedComparison?`<article class="metric"><span>İğ referans çevresel hızı</span><strong>${fmt(r.travellerSpeedComparison.spindleReferencePeripheralSpeedMPerSec)} m/s</strong></article><article class="metric"><span>Ölçülen kopça devrinden çevresel hız</span><strong>${fmt(r.travellerSpeedComparison.travellerMeasuredPeripheralSpeedMPerSec)} m/s</strong></article><article class="metric"><span>İğ − kopça devir farkı</span><strong>${fmt(r.travellerSpeedComparison.rpmDifference)} dev/dak</strong></article><article class="metric"><span>İğ − kopça çevresel hız farkı</span><strong>${fmt(r.travellerSpeedComparison.peripheralSpeedDifferenceMPerSec)} m/s</strong><small>Bağıl devir farkı: ${fmt(r.travellerSpeedComparison.relativeRpmDifferencePercent)}%</small></article>`:""}
      ${r.rovingBobbinBalance?`<article class="metric"><span>Bir fitil bobininin teorik çalışma süresi</span><strong>${fmt(r.rovingBobbinBalance.perSpindleBobbinRuntimeHours)} saat</strong><small>Aktif iğ başına fitil tüketiminden</small></article><article class="metric"><span>Uzunluktan bulunan bobin süresi</span><strong>${fmt(r.rovingBobbinBalance.lengthBasedBobbinRuntimeHours)} saat</strong><small>Besleme hızı ${fmt(r.rovingBobbinBalance.effectiveFeedSpeedMMin)} m/dak</small></article><article class="metric"><span>Toplam fitil stoku</span><strong>${fmt(r.rovingBobbinBalance.totalStockNetKg)} kg</strong><small>${fmt(r.rovingBobbinBalance.totalStockLengthM)} m · ${fmt(r.rovingBobbinBalance.bobbinCount)} bobin</small></article><article class="metric"><span>Stokun teorik çalışma karşılığı</span><strong>${fmt(r.rovingBobbinBalance.totalStockCoverageHours)} saat</strong><small>Aktif iğlerin toplam teorik tüketimi</small></article><article class="metric"><span>Saatlik bobin tüketim eşdeğeri</span><strong>${fmt(r.rovingBobbinBalance.bobbinConsumptionPerHour)} bobin/saat</strong></article><article class="metric"><span>Bobin kütle–uzunluk kapanışı</span><strong>${fmt(r.rovingBobbinBalance.bobbinMassLengthClosureGrams)} g</strong><small>Toplam stok kapanışı ${fmt(r.rovingBobbinBalance.stockMassLengthClosureKg)} kg</small></article>`:""}
    ${r.copPackageBalance?`<article class="metric"><span>Bir kop net iplik kütlesi</span><strong>${fmt(r.copPackageBalance.netCopGrams)} g</strong><small>Dolu kop − boş masura darası</small></article><article class="metric"><span>Toplam kop net iplik kütlesi</span><strong>${fmt(r.copPackageBalance.totalNetMassKg)} kg</strong><small>${fmt(r.copPackageBalance.bobbinCount)} kop</small></article><article class="metric"><span>Bir kop teorik iplik uzunluğu</span><strong>${fmt(r.copPackageBalance.lengthPerCopM)} m</strong></article><article class="metric"><span>Toplam teorik iplik uzunluğu</span><strong>${fmt(r.copPackageBalance.totalLengthM)} m</strong></article><article class="metric"><span>Uzunluk × tex kütle kontrolü</span><strong>${fmt(r.copPackageBalance.calculatedLengthMassKg)} kg</strong><small>Kop kütlesi farkı: ${fmt(r.closure.copPackageLengthMassDifferenceKg)} kg</small></article><article class="metric"><span>Üretim süresi net miktarıyla fark</span><strong>${fmt(r.copPackageBalance.massDifferenceKg)} kg</strong><small>Bağıl fark: ${fmt(r.copPackageBalance.relativeMassDifferencePercent)}%</small></article><article class="metric"><span>Bir kop için teorik oluşum süresi</span><strong>${fmt(r.copPackageBalance.theoreticalCopFormationMinutes)} dakika</strong><small>Tek iğde, sabit teorik çıkış hızı varsayımı</small></article><article class="metric"><span>Çalışma süresinde teorik kop eşdeğeri</span><strong>${fmt(r.copPackageBalance.theoreticalCopEquivalentCount)} kop</strong><small>${fmt(r.copPackageBalance.completedCopEquivalentCount)} tam kop eşdeğeri</small></article><article class="metric"><span>Sonraki kopta kalan teorik dolum</span><strong>${fmt(r.copPackageBalance.residualNetYarnGrams)} g</strong><small>${fmt(r.copPackageBalance.partialCopFillFraction*100)}% kop dolumu</small></article><article class="metric"><span>Saatlik teorik kop eşdeğeri</span><strong>${fmt(r.copPackageBalance.theoreticalCopEquivalentPerHour)} kop/saat</strong><small>Net senaryo üretimi / kop net gramı</small></article><article class="metric"><span>Aktif iğ başına net iplik</span><strong>${fmt(r.copPackageBalance.netYarnPerActiveSpindleGrams)} g</strong><small>${fmt(r.activeSpindleCount)} aktif iğ üzerinden eşit dağılım</small></article><article class="metric"><span>Aktif iğ başına kop eşdeğeri</span><strong>${fmt(r.copPackageBalance.theoreticalCopEquivalentPerSpindle)} kop</strong><small>${fmt(r.copPackageBalance.completedCopEquivalentPerSpindle)} tam kop eşdeğeri / iğ</small></article><article class="metric"><span>İğ başına kalan teorik iplik</span><strong>${fmt(r.copPackageBalance.residualNetYarnPerSpindleGrams)} g</strong><small>${fmt(r.copPackageBalance.partialCopFillPerSpindle*100)}% kısmi dolum eşdeğeri</small></article><article class="metric"><span>Tartılmış paketten kop eşdeğeri</span><strong>${fmt(r.copPackageBalance.measuredCopEquivalentCount)} kop</strong><small>Girilen adet: ${fmt(r.copPackageBalance.bobbinCount)} · fark: ${fmt(r.copPackageBalance.copPackageBalanceClosures.measuredCopEquivalentCountDifference)}</small></article><article class="metric"><span>Ölçülen paket net kütlesi / aktif iğ</span><strong>${fmt(r.copPackageBalance.packageNetMassPerActiveSpindleGrams)} g/iğ</strong><small>Paket toplamının aktif iğlere eşit dağıtıldığı teorik karşılaştırma</small></article><article class="metric"><span>Paket ve üretim iğ başına kütle farkı</span><strong>${fmt(r.copPackageBalance.packageVsProductionPerSpindleDifferenceGrams)} g/iğ</strong><small>Ölçülen paket dağılımı varsayımı ile süre net üretimi arasındaki fark</small></article><article class="metric"><span>Kop adedi–kütle kapanışı</span><strong>${fmt(r.copPackageBalance.copPackageBalanceClosures.copCountMassReconstructionGrams)} g</strong><small>Kop adedi × net kop gramı − tartılmış toplam net kütle</small></article>`:""}
     ${r.travellerForce?`<article class="metric"><span>İdeal merkezcil ivme</span><strong>${fmt(r.travellerForce.centripetalAccelerationMPerSec2)} m/s²</strong></article><article class="metric"><span>İdeal noktasal kütle merkezcil kuvveti</span><strong>${fmt(r.travellerForce.idealCentripetalForceN)} N</strong><small>${fmt(r.travellerForce.idealCentripetalForceMilliN)} mN · gerçek kopça kuvveti değildir</small></article>`:""}
     <article class="metric"><span>Hesaplamalarda kullanılan iğ devri</span><strong>${fmt(r.spindleRpm)} dev/dak</strong><small>${r.spindleRpmCurve.length?`İğ devir eğrisi · ${r.spindleRpmCurve.length} ölçüm noktasının ortalaması`:"Referans iğ devri"}</small></article>
     <article class="metric"><span>İğ frekansı</span><strong>${fmt(r.spindleFrequencyHz)} Hz</strong></article>
     <article class="metric"><span>İğ açısal hızı</span><strong>${fmt(r.angularVelocityRadPerSec)} rad/s</strong></article>
     <article class="metric"><span>Ters hesap çıkış hızı</span><strong>${fmt(r.reverseDeliverySpeedMMin)} m/dak</strong></article>
     <article class="metric"><span>İleri / ters hız farkı</span><strong>${fmt(r.consistencyDifferenceMMin)} m/dak</strong><small>Bağıl fark: ${fmt(r.consistencyRelativePercent)}%</small></article>
     <article class="metric"><span>İplik numarası eşdeğerleri</span><strong>${fmt(r.yarnNm)} Nm · ${fmt(r.yarnNe)} Ne</strong><small>Geri dönüş: ${fmt(r.nmRoundTripTex)} / ${fmt(r.neRoundTripTex)} tex</small></article>
     <article class="metric"><span>Büküm eşdeğeri</span><strong>${fmt(r.twistTpi)} TPI</strong><small>Geri hesap: ${fmt(r.reverseTwistTpm)} TPM</small></article>
     <article class="metric"><span>Bağımsız üretim formülü</span><strong>${fmt(r.independentTheoreticalKgPerHour)} kg/saat</strong><small>Hedef üretim modülüyle karşılaştırma</small></article>
     <article class="metric"><span>TPI tabanlı bağımsız çıkış hızı</span><strong>${fmt(r.productionFromCountSystems.deliveryFromTpiMMin)} m/dak</strong><small>İnç/dak → metre/dak dönüşümü</small></article>
     <article class="metric"><span>Uzunluk × tex üretimi</span><strong>${fmt(r.productionFromCountSystems.massFromTexKgPerHour)} kg/saat</strong><small>Toplam iplik uzunluğundan kütle</small></article>
     <article class="metric"><span>Uzunluk × Nm üretimi</span><strong>${fmt(r.productionFromCountSystems.massFromNmKgPerHour)} kg/saat</strong></article>
     <article class="metric"><span>Uzunluk × Ne üretimi</span><strong>${fmt(r.productionFromCountSystems.massFromNeKgPerHour)} kg/saat</strong></article>
     <article class="metric"><span>TPM yoluyla çıkış hızı kapanışı</span><strong>${fmt(r.processChainClosure.tpmSpeedDifferenceMMin)} m/dak</strong><small>TPM formülü − ana çıkış hızı</small></article>
     <article class="metric"><span>TPI yoluyla çıkış hızı kapanışı</span><strong>${fmt(r.processChainClosure.tpiSpeedDifferenceMMin)} m/dak</strong><small>İnç/dak dönüşümü − ana çıkış hızı</small></article>
     <article class="metric"><span>Süre bazlı net kütle kapanışı</span><strong>${fmt(r.processChainClosure.netDurationClosureDifferenceKg)} kg</strong><small>Net kg/saat × süre − ters süre formülü</small></article>
     <article class="metric"><span>Tex/Nm/Ne süre kütle kapanışları</span><strong>${fmt(r.processChainClosure.texDurationMassClosureDifferenceKg)} / ${fmt(r.processChainClosure.nmDurationMassClosureDifferenceKg)} / ${fmt(r.processChainClosure.neDurationMassClosureDifferenceKg)} kg</strong><small>Uzunluk × doğrusal yoğunluk − teorik süre kütlesi</small></article>
     ${r.elastaneFeedBalance?`<article class="metric"><span>Elastan besleme hızı</span><strong>${fmt(r.elastaneFeedBalance.feedSpeedMMin)} m/dak</strong><small>Ring çıkış hızı / girilen çekim oranı</small></article><article class="metric"><span>Çekim sonrası hesaplanan elastan</span><strong>${fmt(r.elastaneFeedBalance.calculatedFinalElastaneTex)} tex</strong><small>Ham ${fmt(r.elastaneFeedBalance.undraftedElastaneDtex)} dtex · çekim ${fmt(r.elastaneFeedBalance.elastaneDraftRatio)}</small></article><article class="metric"><span>Ham elastan teorik tüketimi</span><strong>${fmt(r.elastaneFeedBalance.elastaneConsumptionKgPerHour)} kg/saat</strong></article>${r.elastaneFeedBalance.enteredFinalElastaneTexDifference===null?"":`<article class="metric"><span>Nihai tex giriş farkı</span><strong>${fmt(r.elastaneFeedBalance.enteredFinalElastaneTexDifference)} tex</strong></article>`}`:""}
     ${r.coreYarnBalance?`<article class="metric"><span>Özlü iplik kılıf tex</span><strong>${fmt(r.coreYarnBalance.sheathTex)} tex</strong></article><article class="metric"><span>Çekim sonrası elastan payı</span><strong>${fmt(r.coreYarnBalance.elastanePercent)}%</strong><small>${fmt(r.coreYarnBalance.finalElastaneTex)} tex</small></article><article class="metric"><span>Kılıf tüketimi</span><strong>${fmt(r.coreYarnBalance.sheathKgPerHour)} kg/saat</strong></article><article class="metric"><span>Elastan tüketimi</span><strong>${fmt(r.coreYarnBalance.elastaneKgPerHour)} kg/saat</strong></article><article class="metric"><span>Toplam bileşen tüketimi</span><strong>${fmt(r.coreYarnBalance.totalComponentKgPerHour)} kg/saat</strong></article><article class="metric"><span>Özlü iplik kütle akışı farkı</span><strong>${fmt(r.coreYarnBalance.massFlowDifferenceKgPerHour)} kg/saat</strong><small>Bağıl fark: ${fmt(r.coreYarnBalance.relativeDifferencePercent)}%</small></article>`:""}
     ${r.measuredDeliveryAnalysis?`<article class="metric"><span>Ölçülen iplik çıkış hızı farkı</span><strong>${fmt(r.measuredDeliveryAnalysis.deliverySpeedDifferenceMMin)} m/dak</strong><small>Bağıl fark: ${fmt(r.measuredDeliveryAnalysis.deliverySpeedDifferencePercent)}%</small></article><article class="metric"><span>Ölçülen çıkış hızından üretim</span><strong>${fmt(r.measuredDeliveryAnalysis.measuredDeliveryProductionKgPerHour)} kg/saat</strong><small>Teorik çıkış üretiminden fark: ${fmt(r.measuredDeliveryAnalysis.measuredDeliveryProductionDifferenceKgPerHour)} kg/saat</small></article><article class="metric"><span>Ölçülen uzunluktan tex kütle akışı</span><strong>${fmt(r.measuredDeliveryAnalysis.measuredMassFromTexKgPerHour)} kg/saat</strong></article><article class="metric"><span>Ölçülen uzunluktan Nm / Ne kütle akışı</span><strong>${fmt(r.measuredDeliveryAnalysis.measuredMassFromNmKgPerHour)} / ${fmt(r.measuredDeliveryAnalysis.measuredMassFromNeKgPerHour)} kg/saat</strong></article><article class="metric"><span>Ölçülen kütle kapanış farkları</span><strong>${fmt(r.measuredDeliveryAnalysis.measuredTexMassClosureKgPerHour)} / ${fmt(r.measuredDeliveryAnalysis.measuredNmMassClosureKgPerHour)} / ${fmt(r.measuredDeliveryAnalysis.measuredNeMassClosureKgPerHour)} kg/saat</strong><small>Sırasıyla tex / Nm / Ne bağımsız yolları</small></article>`:""}
     ${r.rovingBalance?`<article class="metric"><span>Fitil toplam çekimi</span><strong>${fmt(r.rovingBalance.totalDraft)} kat</strong><small>Fitil / çıkış iplik tex</small></article><article class="metric"><span>Fitil besleme hızı</span><strong>${fmt(r.rovingBalance.feedSpeedMMin)} m/dak</strong></article><article class="metric"><span>Hesaplanan fitil tüketimi</span><strong>${fmt(r.rovingBalance.rovingConsumptionKgPerHour)} kg/saat</strong><small>Verim %100, fire %0 teorik karşılaştırma</small></article><article class="metric"><span>Fitil–iplik kütle akışı farkı</span><strong>${fmt(r.rovingBalance.massFlowDifferenceKgPerHour)} kg/saat</strong><small>Bağıl fark: ${fmt(r.rovingBalance.relativeDifferencePercent)}%</small></article>${r.rovingBalance.measuredFeedAnalysis ? "<article class=\"metric\"><span>Ölçülen fitil besleme hızı farkı</span><strong>"+fmt(r.rovingBalance.measuredFeedAnalysis.feedSpeedDifferenceMMin)+" m/dak</strong><small>Bağıl fark: "+fmt(r.rovingBalance.measuredFeedAnalysis.feedSpeedDifferencePercent)+"%</small></article><article class=\"metric\"><span>Ölçülen beslemeden türetilen çekim</span><strong>"+fmt(r.rovingBalance.measuredFeedAnalysis.measuredDraft)+" kat</strong><small>Tex oranı çekiminden fark: "+fmt(r.rovingBalance.measuredFeedAnalysis.draftDifference)+"</small></article><article class=\"metric\"><span>Ölçülen besleme hızından fitil tüketimi</span><strong>"+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedImpliedConsumptionKgPerHour)+" kg/saat</strong><small>Teorik iplik üretiminden fark: "+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedMassFlowDifferenceKgPerHour)+" kg/saat</small></article>"+"<article class=\"metric\"><span>Ölçülen fitil uzunluğu</span><strong>"+fmt(r.rovingBalance.measuredFeedAnalysis.measuredRovingLengthPerHourM)+" m/saat</strong></article><article class=\"metric\"><span>Fitil kütle akışı (tex / Nm / Ne)</span><strong>"+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedMassFromTexKgPerHour)+" / "+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedMassFromNmKgPerHour)+" / "+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedMassFromNeKgPerHour)+" kg/saat</strong></article><article class=\"metric\"><span>Fitil giriş – iplik çıkış kütle farkı</span><strong>"+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedToOutputMassDifferenceKgPerHour)+" kg/saat</strong><small>Çıkışa göre bağıl fark: "+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedToOutputMassDifferencePercent)+"%</small></article><article class=\"metric\"><span>Fitil tüketim formülü kapanışları (tex / Nm / Ne)</span><strong>"+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedTexFormulaClosureKgPerHour)+" / "+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedNmFormulaClosureKgPerHour)+" / "+fmt(r.rovingBalance.measuredFeedAnalysis.measuredFeedNeFormulaClosureKgPerHour)+" kg/saat</strong></article>" : ""}`:""}
     ${r.rovingBalance?.measuredDraftStageAnalysis?`<article class="metric"><span>Birinci kademe çekimi</span><strong>${fmt(r.rovingBalance.measuredDraftStageAnalysis.firstStageDraft)} kat</strong></article><article class="metric"><span>İkinci kademe çekimi</span><strong>${fmt(r.rovingBalance.measuredDraftStageAnalysis.secondStageDraft)} kat</strong></article><article class="metric"><span>Kademeli toplam çekim</span><strong>${fmt(r.rovingBalance.measuredDraftStageAnalysis.compoundedDraft)} kat</strong><small>Doğrudan çekim farkı: ${fmt(r.rovingBalance.measuredDraftStageAnalysis.stageDraftClosureDifference)}</small></article>`:""}
    </div>
    ${r.copPackageBalance?`<p class="hint">Kop oluşum süresi tek iğ için sabit teorik çıkış hızından türetilir. Çalışma süresindeki kop miktarı toplam net üretimin kop net kütlesine bölünmesiyle bulunan teorik eşdeğerdir. İğ başına değerler toplam net üretimin aktif iğlere eşit dağıldığı varsayımına dayanır; gerçek iğ bazlı üretim ölçümü, kop değiştirme çevrimi veya fiilî kop sayımı değildir.</p>`:""}
    ${r.rovingBobbinBalance?`<p class="hint">Fitil bobini çalışma süresi, bobin net kütlesi ve aktif iğ başına teorik fitil tüketiminden; stok süresi ise toplam bobin kütlesinin bütün aktif iğlerin teorik tüketimine bölünmesinden hesaplanır. Girilen bobin uzunluğu × fitil tex ile kütle kapanışı bağımsız doğrulanır. Bunlar eşit besleme varsayımına dayalı teorik değerlerdir; gerçek bobin değişim zamanı veya makine duruşu ölçümü değildir.</p>`:""}
    ${r.rovingBalance?.measuredFeedAnalysis?`<p class="hint">Ölçülen fitil besleme uzunluğu ve fitil tex/Nm/Ne üzerinden giriş kütle akışı bağımsız hesaplanır; ölçülen iplik çıkış kütlesiyle farkı gösterilir. Giriş–çıkış farkı yalnızca ölçülen hızlar ve doğrusal yoğunluklardan türetilen matematiksel karşılaştırmadır; proses kaybı, fire, verim veya kalite ölçümü değildir.</p>`:""}
    ${r.rovingBalance?.measuredDraftStageAnalysis?`<p class="hint">Kademeli çekim, yalnızca kullanıcı tarafından ölçülmüş fitil besleme, ara hız ve iplik çıkış hızlarından iki hız oranı olarak hesaplanır. Kademe çekimlerinin çarpımı doğrudan toplam çekimle karşılaştırılır. Ara hız ölçümü makine silindir konumu, gerçek çekim zonu veya ayar önerisi anlamına gelmez.</p>`:""}
    ${r.rovingBalance?`<p class="hint">Fitil–iplik kütle dengesi, fitil ve iplik kütle akışlarını verim %100 ve fire %0 teorik bazında karşılaştırır. Ölçülen fitil besleme hızı girilirse bu hızdan matematiksel çekim ve fitil tüketimi türetilerek tex oranı ve iplik kütle akışıyla ayrıca karşılaştırılır. Ölçüm, makine kabul limiti veya ayar önerisi değildir.</p>`:""}
    ${r.elastaneFeedBalance?`<p class="hint">Ham elastan besleme analizi, ring çıkış hızı ve kullanıcı tarafından girilen çekim oranından besleme hızını; ham dtex ve çekim oranından nihai tex ile teorik elastan tüketimini hesaplar. Bu oran makine ayarı önerisi değildir; ölçülen değerlerle doğrulanmalıdır.</p>`:""}
    ${r.coreYarnBalance?`<p class="hint">Özlü iplik bileşen dengesi, çekim sonrası elastan tex ve kılıf tex toplamını nihai iplik tex ile eşleştirir. Kılıf ve elastan tüketimleri aynı ring çıkış uzunluğu ve aktif iğ sayısında, verim %100 teorik bazında hesaplanır. Beslenen ham elastan dtex değeri değildir; çekim sonrası nihai elastan tex girilmelidir. Makine kabul toleransı veya proses uygunluğu sonucu değildir.</p>`:""}
    <p class="hint">202. aşama proses zinciri kapanışı, TPM ve TPI yollarından bulunan çıkış hızlarını; tex, Nm ve Ne üzerinden uzunluk-kütle hesaplarını; saatlik net üretim × süre sonucunu bağımsız süre formülüyle karşılaştırır. Sıfıra yakın farklar yalnızca kullanılan formüllerin aritmetik tutarlılığını gösterir; gerçek makine ölçümü veya kabul toleransı değildir.</p>
    <p class="hint">Modüller arası kapanış farkları: Nm→tex ${fmt(r.closure.nmTexDifference)} · Ne→tex ${fmt(r.closure.neTexDifference)} · büküm/çıkış hızı ${fmt(r.closure.twistDeliveryDifference)} m/dak · ters büküm ${fmt(r.closure.reverseTwistDifference)} TPM · üretim ${fmt(r.closure.theoreticalProductionDifference)} kg/saat · TPI hız ${fmt(r.closure.tpiDeliveryDifferenceMMin)} m/dak · tex/Nm/Ne kütle farkları ${fmt(r.closure.lengthToMassTexDifferenceKgPerHour)} / ${fmt(r.closure.lengthToMassNmDifferenceKgPerHour)} / ${fmt(r.closure.lengthToMassNeDifferenceKgPerHour)} kg/saat. Bunlar matematiksel farklardır; keyfî tolerans veya makine kabul limiti değildir.</p>
    ${r.sensitivityAnalysis?'<p class="hint">Duyarlılık sonuçları merkezî sonlu fark yaklaşımıdır. Esneklik, giriş değişiminin yüzde değişimine karşı çıktının yüzde değişimini ifade eder. Her parametre tek tek değiştirilmiştir; değişkenler arası etkileşim, gerçek makine cevabı, kalibrasyon belirsizliği, tolerans veya optimum ayar anlamına gelmez.</p>':""}
${r.comparisonScenario?'<p class="hint">İkinci senaryo karşılaştırması aynı aktif iğ sayısı, verim, fire ve çalışma süresini kullanır. İplik numarası, iğ devri ve büküm ikinci senaryo için ayrı kullanıcı girdileridir; farklar ilk senaryoya göre hesaplanır. Bu karşılaştırma makine kapasite limiti, optimum ayar veya kalite sonucu değildir.</p>':""}
    <p class="hint">Üretim kayıp dengesi: teorik üretim önce kullanıcı verim senaryosuyla brüt üretime çevrilir; verim farkı ayrı, brüt üretim üzerindeki fire/kayıp ayrı hesaplanır. Girilen süre boyunca bu iki kayıp ve net üretim teorik toplamı kapatır. Bu bir senaryo ayrıştırmasıdır; ölçülmüş makine kaybı veya kalite sınıflandırması değildir.</p>
    <p class="hint">Kontrol girdileri: ${fmt(r.yarnTex)} tex · ${fmt(r.spindleRpm)} dev/dak · ${fmt(r.twistTpm)} TPM · ${fmt(r.activeSpindleCount)} aktif iğ · verim ${fmt(r.efficiencyPercent)}% · fire ${fmt(r.wastePercent)}%.</p>
    ${renderCalculationTraceList(calc.traces,"Proses zinciri formül izi")}`;
   output.hidden=false;
  }catch(err){error.textContent=err instanceof Error?err.message:"Hesaplama yapılamadı.";error.hidden=false;}
 });
}
