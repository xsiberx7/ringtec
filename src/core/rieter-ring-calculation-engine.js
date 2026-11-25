// Canonical Rieter RING calculation engine assembled from typed module definitions.
import { createCalculationEngine } from "./calculation-engine.js";
import { createRovingCalculationDefinitions } from "./register-roving-calculations.js";
import { createCoreYarnCalculationDefinitions } from "./register-core-yarn-calculations.js";
import { createReverseCalculationDefinitions } from "./register-reverse-calculations.js";

export function createRieterRingCalculationEngine() {
  const engine = createCalculationEngine({ domain: "ring-spinning" });
  engine.registerMany([
    ...createRovingCalculationDefinitions(),
    ...createCoreYarnCalculationDefinitions(),
    ...createReverseCalculationDefinitions()
  ]);
  return engine;
}
