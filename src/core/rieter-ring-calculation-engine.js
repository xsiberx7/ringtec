// Canonical Rieter RING calculation engine assembled from typed module definitions.
import { createCalculationEngine } from "./calculation-engine.js";
import { createRovingCalculationDefinitions } from "./register-roving-calculations.js";
import { createCoreYarnCalculationDefinitions } from "./register-core-yarn-calculations.js";
import { createReverseCalculationDefinitions } from "./register-reverse-calculations.js";
import { createSkillCalculationDefinitions } from "./register-skill-calculations.js";
import { createTargetProductionCalculationDefinitions } from "./register-target-production-calculations.js";
import { createDraftingCalculationDefinitions } from "./register-drafting-calculations.js";
import { createQualityIndicatorCalculationDefinitions } from "./register-quality-indicator-calculations.js";
import { createMeasurementRangeCalculationDefinitions } from "./register-measurement-range-calculations.js";
import { createRingKinematicsCalculationDefinitions } from "./register-ring-kinematics-calculations.js";
import { createRingPackageGeometryCalculationDefinitions } from "./register-ring-package-geometry-calculations.js";
import { createRingYarnMassLengthCalculationDefinitions } from "./register-ring-yarn-mass-length-calculations.js";
import { createRingCopTargetCalculationDefinitions } from "./register-ring-cop-target-calculations.js";

export function createRieterRingCalculationEngine() {
  const engine = createCalculationEngine({ domain: "ring-spinning" });
  engine.registerMany([
    ...createRovingCalculationDefinitions(),
    ...createCoreYarnCalculationDefinitions(),
    ...createReverseCalculationDefinitions(),
    ...createSkillCalculationDefinitions(),
    ...createTargetProductionCalculationDefinitions(),
    ...createDraftingCalculationDefinitions(),
    ...createQualityIndicatorCalculationDefinitions(),
    ...createMeasurementRangeCalculationDefinitions(),
    ...createRingKinematicsCalculationDefinitions(),
    ...createRingPackageGeometryCalculationDefinitions(),
    ...createRingYarnMassLengthCalculationDefinitions(),
    ...createRingCopTargetCalculationDefinitions()
  ]);
  return engine;
}
