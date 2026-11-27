// Canonical Rieter RING calculation engine assembled from typed module definitions.
import { createCalculationEngine } from "./calculation-engine.js";
import { flattenCalculationModules } from "./calculation-module-assembly.js";
import { createRovingCalculationDefinitions } from "./register-roving-calculations.js";
import { createCoreYarnCalculationDefinitions } from "./register-core-yarn-calculations.js";
import { createReverseCalculationDefinitions } from "./register-reverse-calculations.js";
import { createSkillCalculationDefinitions } from "./register-skill-calculations.js";
import { createTargetProductionCalculationDefinitions } from "./register-target-production-calculations.js";
import { createDraftingCalculationDefinitions } from "./register-drafting-calculations.js";
import { createQualityIndicatorCalculationDefinitions } from "./register-quality-indicator-calculations.js";
import { createMeasurementRangeCalculationDefinitions } from "./register-measurement-range-calculations.js";
import { createRingKinematicsCalculationDefinitions } from "./register-ring-kinematics-calculations.js";
import { createBalloonGeometryCalculationDefinitions } from "./register-balloon-geometry-calculations.js";
import { createRingPackageGeometryCalculationDefinitions } from "./register-ring-package-geometry-calculations.js";
import { createRingYarnMassLengthCalculationDefinitions } from "./register-ring-yarn-mass-length-calculations.js";
import { createRingCopTargetCalculationDefinitions } from "./register-ring-cop-target-calculations.js";
import { createG38MachineLengthCalculationDefinitions } from "./register-g38-machine-length-calculations.js";
import { createG37MachineLengthCalculationDefinitions } from "./register-g37-machine-length-calculations.js";
import { createK48MachineLengthCalculationDefinitions } from "./register-k48-machine-length-calculations.js";

export function createRieterRingCalculationEngine() {
  const engine = createCalculationEngine({ domain: "ring-spinning" });
  const modules = [
    { name: "roving", definitions: createRovingCalculationDefinitions() },
    { name: "core-yarn", definitions: createCoreYarnCalculationDefinitions() },
    { name: "reverse", definitions: createReverseCalculationDefinitions() },
    { name: "skill", definitions: createSkillCalculationDefinitions() },
    { name: "target-production", definitions: createTargetProductionCalculationDefinitions() },
    { name: "drafting", definitions: createDraftingCalculationDefinitions() },
    { name: "quality-indicator", definitions: createQualityIndicatorCalculationDefinitions() },
    { name: "measurement-range", definitions: createMeasurementRangeCalculationDefinitions() },
    { name: "ring-kinematics", definitions: createRingKinematicsCalculationDefinitions() },
    { name: "balloon-geometry", definitions: createBalloonGeometryCalculationDefinitions() },
    { name: "ring-package-geometry", definitions: createRingPackageGeometryCalculationDefinitions() },
    { name: "ring-yarn-mass-length", definitions: createRingYarnMassLengthCalculationDefinitions() },
    { name: "ring-cop-target", definitions: createRingCopTargetCalculationDefinitions() },
    { name: "g37-machine-length", definitions: createG37MachineLengthCalculationDefinitions() },
    { name: "g38-machine-length", definitions: createG38MachineLengthCalculationDefinitions() },
    { name: "k48-machine-length", definitions: createK48MachineLengthCalculationDefinitions() }
  ];
  engine.registerMany(flattenCalculationModules(modules));
  return engine;
}
