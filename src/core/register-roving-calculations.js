// Roving calculation definitions shared by the legacy registry and the hardened engine.
import { registerCalculation } from './calculation-registry.js';
import { rovingCountToTex, rovingDraftFromTex, requiredRovingTex, rovingFeedSpeed, rovingConsumptionKgPerHour, rovingBobbinsForTargetMass } from './roving-calculations.js';

const SOURCE = 'RINGTEX roving/ring-yarn linear-density and mass-balance equations; machine-specific applicability and draft limits require applicable Rieter RING documentation.';
const assumptions = ['Rieter RING applicability only.', 'No machine-specific draft, speed or limit is inferred.', 'For core yarn, outputTex means sheath-component tex; elastane is calculated separately.'];
const number = (name, extra = {}) => ({ name, type: 'number', ...extra });
const optionalNumber = (name) => number(name, { required: false });

export function createRovingCalculationDefinitions() {
  return [
    { id: 'ring.roving.count-to-tex', label: 'Fitil numarasını tex’e dönüştür', inputs: [number('value', { min: Number.MIN_VALUE }), { name: 'unit', type: 'string', enum: ['Ne', 'Nm', 'dtex', 'tex'] }], outputUnit: 'tex', formula: 'Ne: 590.5 / Ne; Nm: 1000 / Nm; dtex: dtex / 10; tex: tex', calculate: ({value,unit}) => rovingCountToTex(value,unit) },
    { id: 'ring.roving.total-draft', label: 'Fitil toplam çekim oranı', inputs: [number('rovingTex', { min: Number.MIN_VALUE }), number('outputTex', { min: Number.MIN_VALUE })], outputUnit: 'fold', formula: 'Toplam çekim = fitil tex / çıkış bileşeni tex', calculate: ({rovingTex,outputTex}) => rovingDraftFromTex(rovingTex,outputTex).totalDraft },
    { id: 'ring.roving.required-tex', label: 'Gerekli fitil tex', inputs: [number('outputTex', { min: Number.MIN_VALUE }), number('totalDraft', { min: Number.MIN_VALUE })], outputUnit: 'tex', formula: 'Gerekli fitil tex = çıkış bileşeni tex × toplam çekim', calculate: ({outputTex,totalDraft}) => requiredRovingTex(outputTex,totalDraft).requiredRovingTex },
    { id: 'ring.roving.feed-speed', label: 'Fitil besleme hızı', inputs: [number('deliverySpeedMMin', { min: Number.MIN_VALUE }), number('totalDraft', { min: Number.MIN_VALUE })], outputUnit: 'm/min', formula: 'Fitil besleme hızı = ring çıkış hızı / toplam çekim', calculate: ({deliverySpeedMMin,totalDraft}) => rovingFeedSpeed(deliverySpeedMMin,totalDraft).rovingFeedSpeedMMin },
    { id: 'ring.roving.consumption', label: 'Saatlik fitil tüketimi', inputs: [number('rovingTex', { min: Number.MIN_VALUE }), number('deliverySpeedMMin', { min: Number.MIN_VALUE }), number('totalDraft', { min: Number.MIN_VALUE }), number('spindleCount', { min: 1, integer: true }), optionalNumber('efficiencyPercent'), optionalNumber('wastePercent')], outputUnit: 'kg/h', formula: 'Fitil kg/h = fitil tex × fitil besleme m/min × aktif iğ × 60 / 1,000,000; senaryo kaybı ayrıca uygulanır', calculate: (input) => rovingConsumptionKgPerHour(input).requiredRovingKgPerHour },
    { id: 'ring.roving.bobbin-count', label: 'Hedef fitil kütlesi için bobin adedi', inputs: [number('targetRovingKg', { min: Number.MIN_VALUE }), number('netRovingPerBobbinGrams', { min: Number.MIN_VALUE })], outputUnit: 'bobbin', formula: 'Bobin adedi = yukarı yuvarla(hedef kg × 1000 / bobin net gram)', calculate: ({targetRovingKg,netRovingPerBobbinGrams}) => rovingBobbinsForTargetMass(targetRovingKg,netRovingPerBobbinGrams).requiredWholeBobbinCount }
  ].map((definition) => ({ ...definition, domain: 'ring-spinning', version: '1.0.0', source: SOURCE, assumptions }));
}

// Backward-compatible adapter for modules still using the original Map registry.
export function registerRovingCalculations(registry) {
  return createRovingCalculationDefinitions().map((definition) => registerCalculation(registry, definition));
}
