
const CONSTANTS = Object.freeze({
  COTTON_TEX: 590.5,
  NE_TO_NM: 1.693,
  DENIER_TO_TEX_FACTOR: 9
});

function numeric(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`${name} sonlu bir sayı olmalıdır.`);
  }
  return value;
}

function positive(value, name) {
  const n = numeric(value, name);
  if (n <= 0) {
    throw new Error(`${name} pozitif bir sayı olmalıdır.`);
  }
  return n;
}

function nonNegative(value, name) {
  const n = numeric(value, name);
  if (n < 0) {
    throw new Error(`${name} sıfır veya pozitif olmalıdır.`);
  }
  return n;
}

function result(formulaId, outputs, assumptions) {
  for (const [name, value] of Object.entries(outputs)) {
    if (typeof value === "number" && !Number.isFinite(value)) {
      throw new Error(`Hesaplanan ${name} sonlu bir sayı değil; giriş aralığını kontrol edin.`);
    }
  }
  return Object.freeze({
    formulaId,
    status: "engineering_candidate",
    outputs: Object.freeze(outputs),
    assumptions: Object.freeze(assumptions),
    warnings: Object.freeze([
      "Sonuçlar mühendislik adayıdır.",
      "Üretim kullanımı öncesinde teknik uzman doğrulaması gerekir."
    ])
  });
}

export function evaluateFormula(formulaId, input = {}) {
  switch (formulaId) {
    case "fabric_mass_candidate": {
      const areaM2 = positive(input.areaM2, "Alan");
      const gsm = positive(input.gsm, "Gramaj");
      const massKg = areaM2 * gsm / 1000;
      return result(formulaId, { areaM2, gsm, theoreticalMassKg: massKg }, [
        "Teorik kütle, alan ile gramajın çarpımının 1000 değerine bölünmesiyle hesaplanır.",
        "Gramajın tüm alan boyunca sabit olduğu varsayılır."
      ]);
    }

    case "fabric_area_candidate": {
      const massKg = positive(input.massKg, "Kütle");
      const gsm = positive(input.gsm, "Gramaj");
      const areaM2 = massKg * 1000 / gsm;
      return result(formulaId, { massKg, gsm, theoreticalAreaM2: areaM2 }, [
        "Kumaş alanı, kütlenin gramaja bölünmesiyle hesaplanır.",
        "Gramajın ve kütlenin temsil edici ve sabit olduğu varsayılır."
      ]);
    }

    case "fabric_roll_length_candidate": {
      const massKg = positive(input.massKg, "Kütle");
      const gsm = positive(input.gsm, "Gramaj");
      const widthM = positive(input.widthM, "En");
      const lengthM = massKg * 1000 / (gsm * widthM);
      return result(formulaId, { massKg, gsm, widthM, theoreticalLengthM: lengthM }, [
        "Kütle, gramaj ve en sabit kabul edilerek teorik kumaş uzunluğu hesaplanır.",
        "Nem, kenar kaybı, sarım ve ölçüm toleransları dahil değildir."
      ]);
    }

    case "fabric_width_conversion_candidate": {
      const widthCm = positive(input.widthCm, "Genişlik");
      return result(formulaId, { widthCm, widthM: widthCm / 100, widthInches: widthCm / 2.54 }, [
        "Genişlik santimetre olarak girilir; metre ve inç karşılıkları hesaplanır.",
        "Bu dönüşüm geometrik ölçü birimi dönüşümüdür."
      ]);
    }

    case "fabric_dimensions_mass_candidate": {
      const widthM = positive(input.widthM, "Kumaş eni");
      const lengthM = positive(input.lengthM, "Kumaş uzunluğu");
      const gsm = positive(input.gsm, "Kumaş gramajı");
      const areaM2 = widthM * lengthM;
      const theoreticalMassGrams = areaM2 * gsm;
      const theoreticalMassKg = theoreticalMassGrams / 1000;
      return result(formulaId, {
        widthM, lengthM, gsm, areaM2,
        theoreticalMassGrams, theoreticalMassKg
      }, [
        "Kumaş eni ve uzunluğunun dikdörtgen alan oluşturduğu varsayılır.",
        "Gramajın tüm yüzeyde sabit olduğu kabul edilir.",
        "Kenar kaybı, fire, nem, sarım ve ölçüm toleransları dahil değildir.",
        "Bu sonuç eğitim amaçlı teorik tahmindir; gerçek üretim kaydı değildir."
      ]);
    }
    case "fabric_gsm_candidate": {
      const massGrams = positive(input.massGrams, "Numune kütlesi");
      const areaM2 = positive(input.areaM2, "Numune alanı");
      const gsm = massGrams / areaM2;
      return result(formulaId, { massGrams, areaM2, gsm }, [
        "Gramaj, numune kütlesinin alanına bölünmesiyle hesaplanır.",
        "Numune alanı metrekare cinsinden girilmelidir; ölçüm toleransları dahil değildir."
      ]);
    }

    case "cotton_ne_length_candidate": {
      const ne = positive(input.ne, "Pamuk Ne");
      const massKg = positive(input.massKg, "İplik kütlesi");
      const nm = ne * CONSTANTS.NE_TO_NM;
      const tex = CONSTANTS.COTTON_TEX / ne;
      const dtex = tex * 10;
      const lengthKm = massKg * 1000 / tex;
      return result(formulaId, {
        Ne: ne, Nm: nm, Tex: tex, dtex,
        massKg, lengthKm, lengthM: lengthKm * 1000
      }, [
        "Ne, pamuk numarası (Ne) sistemi olarak yorumlanır; diğer numara sistemleri için bu formül kullanılmaz.",
        "Uzunluk, kütle ve hesaplanan Tex değerinden teorik olarak türetilir.",
        "Nem, büküm kaynaklı kütle farkı, proses kaybı ve ölçüm toleransları dahil değildir."
      ]);
    }
    case "yarn_length_candidate": {
      const massKg = positive(input.massKg, "Kütle");
      const tex = positive(input.tex, "Tex");
      const lengthKm = massKg * 1000 / tex;
      return result(formulaId, { massKg, tex, lengthKm, lengthM: lengthKm * 1000 }, [
        "Tex, gram/km olarak ele alınmıştır; teorik uzunluk hesabıdır.",
        "Nem, proses kayıpları ve ölçüm toleransları dahil değildir."
      ]);
    }

    case "count_conversion": {
      const ne = positive(input.ne, "Ne");

      return result(formulaId, {
        Ne: ne,
        Nm: ne * CONSTANTS.NE_TO_NM,
        Tex: CONSTANTS.COTTON_TEX / ne
      }, [
        "Pamuk Ne dönüşümünde 590,5 sabiti kullanılmıştır."
      ]);
    }

    case "elastane_core_candidate": {
      const ne = positive(input.ne, "Ne");
      const denier = positive(input.elastaneDenier, "Elastan denyesi");
      const draft = positive(input.draft, "Çekim oranı");

      const mantleTex = CONSTANTS.COTTON_TEX / ne;
      const elastaneTex =
        denier / (CONSTANTS.DENIER_TO_TEX_FACTOR * draft);
      const totalTex = mantleTex + elastaneTex;

      return result(formulaId, {
        mantleTex,
        elastaneTex,
        totalTex,
        elastanePercent: 100 * elastaneTex / totalTex,
        mantlePercent: 100 * mantleTex / totalTex
      }, [
        "Elastan tex hesabı denye / (9 × çekim) varsayımına dayanır.",
        "Gerçek ürün ve makine koşullarıyla doğrulanmalıdır."
      ]);
    }

    case "ring_production_candidate": {
      const spindles = positive(input.spindles, "İğ sayısı");
      if (!Number.isInteger(spindles)) {
        throw new Error("İğ sayısı tam sayı olmalıdır.");
      }
      const delivery = positive(input.deliveryMMin, "Çıkış hızı");
      const tex = positive(input.totalTex, "Toplam tex");
      const hours = positive(input.hours, "Süre");
      const efficiency = nonNegative(input.efficiencyPct, "Randıman");

      if (efficiency > 100) {
        throw new Error("Randıman yüzde 100 değerini aşamaz.");
      }

      const theoreticalKg =
        spindles * delivery * 60 * hours * tex / 1_000_000;

      return result(formulaId, {
        theoreticalKg,
        estimatedNetKg: theoreticalKg * efficiency / 100
      }, [
        "Çıkış hızı ve toplam tex üzerinden teorik tahmindir.",
        "Duruş, kopuş, fire ve kalite kayıpları ayrıca modellenmemiştir."
      ]);
    }

    case "inventory_feasibility_candidate": {
      const stock = nonNegative(
        input.availableElastaneKg,
        "Elastan stoku"
      );
      const percent = positive(
        input.elastanePercent,
        "Elastan oranı"
      );

      if (percent >= 100) {
        throw new Error("Elastan oranı yüzde 100'den küçük olmalıdır.");
      }

      return result(formulaId, {
        theoreticalYarnKg: stock / (percent / 100),
        elastaneKgPer1000KgYarn: percent * 10
      }, [
        "Oran, nihai iplik kütlesindeki elastan payıdır.",
        "Fire ve stok rezervi hesaba katılmamıştır."
      ]);
    }

    case "yarn_linear_density_conversion_candidate": {
      const tex = positive(input.tex, "Tex");
      const denier = tex * 9;
      const dtex = tex * 10;
      const nm = 1000 / tex;
      const cottonNe = CONSTANTS.COTTON_TEX / tex;
      return result(formulaId, { tex, denier, dtex, nm, cottonNe }, [
        "Tex, gram/km (eşdeğer olarak g/1000 m) kabul edilir; denye = Tex × 9 ve dtex = Tex × 10 dönüşümleri kullanılır.",
        "Nm = 1000/Tex genel metrik numara dönüşümüdür; pamuk Ne = 590,5/Tex yaklaşık pamuk numara sistemidir.",
        "Pamuk Ne sonucu yalnızca pamuk Ne sisteminin tanımı için geçerlidir; karışım veya farklı lif sistemlerinde ticari numara etiketiyle birebir aynı olmayabilir."
      ]);
    }
    case "denier_conversion": { const denier=positive(input.denier,"Denye"); const tex=denier/9; return result(formulaId,{denier,tex,dtex:tex*10},["Denye/Tex/dtex birim tanımlarıyla dönüştürülür."]); }
    case "yarn_twist_factor_candidate": {
      const tex = positive(input.tex, "İplik inceliği Tex");
      const tpm = positive(input.tpm, "Büküm TPM");
      const tpi = tpm / 39.3700787402;
      const metricTwistFactor = tpm * Math.sqrt(tex) / 1000;
      return result(formulaId, { tex, tpm, tpi, metricTwistFactor }, [
        "TPM, metre başına tur; TPI, inç başına turdur. TPI = TPM / 39,3700787402 dönüşümü kullanılır.",
        "Metrik büküm faktörü αm = TPM × √Tex / 1000 konvansiyonuyla hesaplanır; farklı kaynaklardaki katsayı tanımları ve birim ölçekleri kontrol edilmelidir.",
        "Büküm faktörü mukavemet, uzama, tüylenme veya üretim uygunluğunu tek başına tahmin etmez."
      ]);
    }
    case "yarn_twist_contraction_candidate": {
      const initialLengthM = positive(input.initialLengthM, "Büküm öncesi iplik uzunluğu");
      const tex = positive(input.tex, "Büküm öncesi iplik inceliği Tex");
      const contractionPct = nonNegative(input.contractionPct, "Uzunluk kısalması");
      if (contractionPct >= 100) throw new Error("Uzunluk kısalması yüzde 100'den küçük olmalıdır.");
      const finalLengthM = initialLengthM * (1 - contractionPct / 100);
      const massGrams = initialLengthM * tex / 1000;
      const effectiveTex = tex / (1 - contractionPct / 100);
      return result(formulaId, {
        initialLengthM, finalLengthM, contractionPct, tex,
        theoreticalMassGrams: massGrams,
        effectiveTex,
        lengthChangeM: finalLengthM - initialLengthM
      }, [
        "Kısalma yüzdesi büküm öncesi uzunluğa uygulanır; bu değer ölçülmüş veya kullanıcı tarafından varsayılmış bir girdidir.",
        "İplik kütlesinin büküm sırasında değişmediği ve yalnızca uzunluğun azaldığı kabul edilir.",
        "Kısalma TPM'den evrensel bir katsayıyla türetilmez; lif, yapı, büküm yönü, gerilim ve proses koşullarına bağlıdır. Bu nedenle hesaplanan etkin Tex teorik kütle/son uzunluk oranıdır.",
        "Nem, yağ/haşıl, fire, proses kaybı ve ölçüm toleransları dahil değildir; üretim veya kalite kaydı oluşturmaz."
      ]);
    }
    case "yarn_twist_direction_candidate": {
      const tpm = positive(input.tpm, "Büküm TPM");
      const direction = input.direction;
      if (direction !== "S" && direction !== "Z") throw new Error("Büküm yönü S veya Z olarak seçilmelidir.");
      const signedTpm = direction === "S" ? tpm : -tpm;
      return result(formulaId, { direction, tpm, signedTpm, tpi: tpm / 39.3700787402 }, [
        "S ve Z, iplik üzerindeki lif/helis eğiminin görsel yönünü tanımlayan standart gösterimlerdir; bu araçta S pozitif, Z negatif işaretle gösterilir.",
        "İşaretli TPM yalnızca yön bilgisini sayısal gösterime taşır; katlı ipliğin bileşik büküm yönünü veya büküm kaybını tek başına hesaplamaz.",
        "Yön, numune üzerinde uygun gözlem ve teknik dokümanla doğrulanmalıdır."
      ]);
    }
    case "twist_conversion": { const tpm=positive(input.tpm,"TPM"); return result(formulaId,{tpm,tpi:tpm/39.3700787402},["Tur/metre ile tur/inç arasında dönüşüm."]); }
    case "yarn_blend_cost_candidate": {
      const totalKg = positive(input.totalKg, "Toplam iplik kütlesi");
      const cottonPct = nonNegative(input.cottonPct, "Pamuk oranı");
      const polyesterPct = nonNegative(input.polyesterPct, "Polyester oranı");
      const elastanePct = nonNegative(input.elastanePct, "Elastan oranı");
      const cottonPricePerKg = nonNegative(input.cottonPricePerKg, "Pamuk birim fiyatı");
      const polyesterPricePerKg = nonNegative(input.polyesterPricePerKg, "Polyester birim fiyatı");
      const elastanePricePerKg = nonNegative(input.elastanePricePerKg, "Elastan birim fiyatı");
      const processingCostPerKg = nonNegative(input.processingCostPerKg, "İşleme birim maliyeti");
      const totalPct = cottonPct + polyesterPct + elastanePct;
      if ([cottonPct, polyesterPct, elastanePct].some(value => value > 100)) throw new Error("Bir lif oranı yüzde 100'ü aşamaz.");
      if (Math.abs(totalPct - 100) > 0.01) throw new Error("Lif oranlarının toplamı yüzde 100 olmalıdır (±0,01 tolerans).");
      const cottonKg = totalKg * cottonPct / 100;
      const polyesterKg = totalKg * polyesterPct / 100;
      const elastaneKg = totalKg * elastanePct / 100;
      const cottonCost = cottonKg * cottonPricePerKg;
      const polyesterCost = polyesterKg * polyesterPricePerKg;
      const elastaneCost = elastaneKg * elastanePricePerKg;
      const materialCost = cottonCost + polyesterCost + elastaneCost;
      const processingCost = totalKg * processingCostPerKg;
      const totalCost = materialCost + processingCost;
      return result(formulaId, {
        totalKg, totalPct, cottonKg, polyesterKg, elastaneKg,
        cottonCost, polyesterCost, elastaneCost, materialCost,
        processingCost, totalCost, estimatedCostPerKg: totalCost / totalKg
      }, [
        "Teorik maliyet, girilen varsayımsal birim fiyatlar ve işleme maliyeti üzerinden hesaplanır.",
        "Para birimi kullanıcı girdileriyle aynı kabul edilir; kur dönüşümü yapılmaz.",
        "Vergi, fire, finansman, enerji, genel gider ve ticari iskonto dahil değildir.",
        "Bu araç gerçek satın alma, stok veya üretim maliyeti kaydı tutmaz."
      ]);
    }
    case "fiber_blend_candidate": {
      const totalKg = positive(input.totalKg, "Toplam karışım kütlesi");
      const cottonPct = nonNegative(input.cottonPct, "Pamuk oranı");
      const polyesterPct = nonNegative(input.polyesterPct, "Polyester oranı");
      const elastanePct = nonNegative(input.elastanePct, "Elastan oranı");
      for (const [name, value] of [["Pamuk", cottonPct], ["Polyester", polyesterPct], ["Elastan", elastanePct]]) {
        if (value > 100) throw new Error(name + " oranı yüzde 100'ü aşamaz.");
      }
      const totalPct = cottonPct + polyesterPct + elastanePct;
      if (Math.abs(totalPct - 100) > 0.01) throw new Error("Lif oranlarının toplamı yüzde 100 olmalıdır (±0,01 tolerans).");
      return result(formulaId, {
        totalKg, totalPct,
        cottonKg: totalKg * cottonPct / 100,
        polyesterKg: totalKg * polyesterPct / 100,
        elastaneKg: totalKg * elastanePct / 100
      }, [
        "Yalnızca üç bileşenli teorik kütle dağılımı hesaplanır.",
        "Fire, nem, proses kaybı ve ticari toleranslar dahil değildir.",
        "Lif oranları kuru kütle bazında ve toplam yüzde 100 kabul edilir."
      ]);
    }
    case "blend_mass_candidate": { const totalKg=positive(input.totalKg,"Toplam kütle"); const percent=positive(input.percent,"Oran"); if(percent>100) throw new Error("Oran yüzde 100'ü aşamaz."); return result(formulaId,{totalKg,percent,componentKg:totalKg*percent/100,remainderKg:totalKg*(100-percent)/100},["Fire ve nem etkileri dahil değildir."]); }
    case "moisture_regain_candidate": {
      const conditionedMassKg = positive(input.conditionedMassKg, "Koşullandırılmış kütle");
      const dryMassKg = positive(input.dryMassKg, "Kuru kütle");
      if (conditionedMassKg < dryMassKg) throw new Error("Koşullandırılmış kütle kuru kütleden küçük olamaz.");
      const moistureMassKg = conditionedMassKg - dryMassKg;
      return result(formulaId, {
        conditionedMassKg, dryMassKg, moistureMassKg,
        moistureRegainPct: 100 * moistureMassKg / dryMassKg,
        moistureContentPct: 100 * moistureMassKg / conditionedMassKg
      }, [
        "Nem alma (regain), su kütlesinin kuru kütleye oranıdır.",
        "Nem içeriği, su kütlesinin toplam koşullandırılmış kütleye oranıdır.",
        "Bu hesap ölçüm veya standart koşullandırma prosedürü yerine geçmez."
      ]);
    }
    case "knit_fabric_yarn_mass_candidate", "yarn_linear_density_conversion_candidate": {
      const areaM2 = positive(input.areaM2, "Örme kumaş alanı");
      const walesPerCm = positive(input.walesPerCm, "Çubuk sıklığı");
      const coursesPerCm = positive(input.coursesPerCm, "Sıra sıklığı");
      const stitchLengthMm = positive(input.stitchLengthMm, "İlmek iplik uzunluğu");
      const yarnTex = positive(input.yarnTex, "İplik Tex");
      const loopCount = areaM2 * 10000 * walesPerCm * coursesPerCm;
      const yarnLengthM = loopCount * stitchLengthMm / 1000;
      const yarnMassKg = yarnLengthM * yarnTex / 1000000;
      return result(formulaId, {
        areaM2, walesPerCm, coursesPerCm, stitchLengthMm, yarnTex,
        loopCount, yarnLengthM, yarnMassKg,
        theoreticalGsm: yarnMassKg * 1000 / areaM2
      }, [
        "Çubuk ve sıra sıklıkları ilmek/cm, ilmek iplik uzunluğu mm/ilmek, iplik inceliği Tex (g/km) olarak girilir.",
        "Dikdörtgen ve homojen ilmek dağılımı varsayılır; kenar bölgeleri ve desen kaynaklı değişkenlik dahil değildir.",
        "İplik besleme gerginliği, elastik geri toplama, terbiye, nem, fire ve ölçüm toleransları hesaba katılmaz.",
        "Sonuç eğitim amaçlı teorik örme kumaş tahminidir; gerçek üretim veya kalite kaydı değildir."
      ]);
    }
    case "woven_fabric_yarn_mass_candidate": {
      const areaM2 = positive(input.areaM2, "Kumaş alanı");
      const warpEndsPerCm = positive(input.warpEndsPerCm, "Çözgü sıklığı");
      const weftPicksPerCm = positive(input.weftPicksPerCm, "Atkı sıklığı");
      const warpTex = positive(input.warpTex, "Çözgü Tex");
      const weftTex = positive(input.weftTex, "Atkı Tex");
      const warpCrimpPct = nonNegative(input.warpCrimpPct, "Çözgü kıvrım oranı");
      const weftCrimpPct = nonNegative(input.weftCrimpPct, "Atkı kıvrım oranı");
      const warpMassKg = areaM2 * warpEndsPerCm * warpTex * (1 + warpCrimpPct / 100) / 10000;
      const weftMassKg = areaM2 * weftPicksPerCm * weftTex * (1 + weftCrimpPct / 100) / 10000;
      const totalYarnMassKg = warpMassKg + weftMassKg;
      return result(formulaId, {
        areaM2, warpEndsPerCm, weftPicksPerCm, warpTex, weftTex,
        warpCrimpPct, weftCrimpPct, warpMassKg, weftMassKg,
        totalYarnMassKg, theoreticalGsm: totalYarnMassKg * 1000 / areaM2
      }, [
        "Çözgü ve atkı sıklıkları iplik/cm, iplik incelikleri Tex (g/km) olarak girilir.",
        "Kıvrım yüzdeleri iplik uzunluğuna uygulanan teorik artış katsayısıdır.",
        "Kenar iplikleri, kumaş kenar yapısı, haşıl, kaplama, nem, fire ve proses kayıpları dahil değildir.",
        "Ne gibi başka numara sistemleri önce ayrı birim dönüşümüyle Tex değerine çevrilmelidir.",
        "Bu hesap teorik dokuma kumaş kütlesidir; gerçek üretim veya kalite kaydı değildir."
      ]);
    }
    case "fabric_shrinkage_mass_candidate": {
      const initialWidthM = positive(input.initialWidthM, "Başlangıç eni");
      const initialLengthM = positive(input.initialLengthM, "Başlangıç boyu");
      const initialGsm = positive(input.initialGsm, "Başlangıç gramajı");
      const widthShrinkagePct = nonNegative(input.widthShrinkagePct, "En çekmesi");
      const lengthShrinkagePct = nonNegative(input.lengthShrinkagePct, "Boy çekmesi");
      if (widthShrinkagePct >= 100 || lengthShrinkagePct >= 100) {
        throw new Error("Çekme oranları yüzde 100'den küçük olmalıdır.");
      }
      const initialAreaM2 = initialWidthM * initialLengthM;
      const initialMassKg = initialAreaM2 * initialGsm / 1000;
      const finalWidthM = initialWidthM * (1 - widthShrinkagePct / 100);
      const finalLengthM = initialLengthM * (1 - lengthShrinkagePct / 100);
      const finalAreaM2 = finalWidthM * finalLengthM;
      const finalGsmAtConstantMass = initialMassKg * 1000 / finalAreaM2;
      const areaChangePct = (finalAreaM2 / initialAreaM2 - 1) * 100;
      return result(formulaId, {
        initialWidthM, initialLengthM, initialGsm,
        widthShrinkagePct, lengthShrinkagePct,
        initialAreaM2, initialMassKg,
        theoreticalFinalWidthM: finalWidthM,
        theoreticalFinalLengthM: finalLengthM,
        theoreticalFinalAreaM2: finalAreaM2,
        areaChangePct, theoreticalFinalGsm: finalGsmAtConstantMass
      }, [
        "Çekme sonrası kumaş kütlesinin değişmediği varsayılır; bu nedenle teorik gramaj alan azaldıkça artar.",
        "Kenar kaybı, fire, nem değişimi, kaplama/terbiye kaynaklı kütle değişimi ve ölçüm toleransları dahil değildir.",
        "Çekme oranları başlangıç ölçülerine ayrı ayrı uygulanır.",
        "Bu sonuç eğitim amaçlı senaryodur; gerçek üretim veya kalite kaydı değildir."
      ]);
    }
    case "fabric_shrinkage_candidate": {
      const initialLengthM = positive(input.initialLengthM, "Başlangıç boyu");
      const initialWidthM = positive(input.initialWidthM, "Başlangıç eni");
      const lengthShrinkagePct = nonNegative(input.lengthShrinkagePct, "Boy çekme oranı");
      const widthShrinkagePct = nonNegative(input.widthShrinkagePct, "En çekme oranı");
      if (lengthShrinkagePct >= 100 || widthShrinkagePct >= 100) {
        throw new Error("Çekme oranları yüzde 100'den küçük olmalıdır.");
      }
      const finalLengthM = initialLengthM * (1 - lengthShrinkagePct / 100);
      const finalWidthM = initialWidthM * (1 - widthShrinkagePct / 100);
      return result(formulaId, {
        initialLengthM, initialWidthM, lengthShrinkagePct, widthShrinkagePct,
        theoreticalFinalLengthM: finalLengthM,
        theoreticalFinalWidthM: finalWidthM,
        initialAreaM2: initialLengthM * initialWidthM,
        theoreticalFinalAreaM2: finalLengthM * finalWidthM,
        areaChangePct: 100 * ((finalLengthM * finalWidthM) / (initialLengthM * initialWidthM) - 1)
      }, [
        "Boy ve en çekme oranları başlangıç ölçülerine ayrı ayrı uygulanır.",
        "Bu teorik geometri hesabı; gerçek numune, ölçüm yöntemi ve standardın yerine geçmez."
      ]);
    }
    default:
      throw new Error(`Bilinmeyen formül: ${formulaId}`);
  }
}

export function listFormulaIds() {
  return [
    "fabric_mass_candidate",
    "fabric_area_candidate",
    "fabric_roll_length_candidate",
    "fabric_width_conversion_candidate",
    "fabric_gsm_candidate",
    "yarn_length_candidate",
    "count_conversion",
    "elastane_core_candidate",
    "ring_production_candidate",
    "inventory_feasibility_candidate", "denier_conversion", "twist_conversion", "blend_mass_candidate", "fabric_shrinkage_candidate", "moisture_regain_candidate", "fiber_blend_candidate", "yarn_blend_cost_candidate", "cotton_ne_length_candidate", "fabric_dimensions_mass_candidate", "fabric_shrinkage_mass_candidate", "woven_fabric_yarn_mass_candidate", "knit_fabric_yarn_mass_candidate", "yarn_linear_density_conversion_candidate", "yarn_twist_factor_candidate", "yarn_twist_contraction_candidate", "yarn_twist_direction_candidate"
  ];
}
