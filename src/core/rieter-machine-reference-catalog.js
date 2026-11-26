// Read-only, source-versioned Rieter compact ring machine references.
// These records are technical references only: they are not machine presets,
// calculation limits, production recommendations, or default input values.

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

const REFERENCES = [
  {
    manufacturer: "Rieter",
    machineFamily: "RING",
    technology: "compact",
    model: "K 46",
    sourceRecords: [
      {
        id: "k46-catalog",
        sourceType: "manufacturer-catalog-third-party-hosted",
        title: "K 46 Compact Spinning Machine",
        url: "https://pdf.directindustry.com/pdf/rieter/k-46-compact-spinning-machine/172425-658308.html",
        revision: "not identified in accessible catalog record",
        accessedAt: "2026-11-26",
        authorityNote: "Rieter-branded catalog hosted on DirectIndustry; verify against the machine-specific original documentation.",
        specifications: [
          { key: "yarnCount", value: "3.7–59 tex; Nm 17–270; Ne 10–160", qualification: "catalog range; machine/material applicability to be verified" },
          { key: "twistRange", value: "200–3000", unit: "T/m" },
          { key: "spindleSpeed", value: 25000, unit: "rpm", qualification: "up to" },
          { key: "mainDrivePower", value: "40 / 55 / 80", unit: "kW", qualification: "catalog says dependent on spindle count and yarn count" },
          { key: "mainsVoltage", value: "400–420", unit: "V" },
          { key: "mainsFrequency", value: "50 / 60", unit: "Hz" },
          { key: "compressedAirMinimumSupplyPressure", value: 7, unit: "bar" }
        ],
        equipmentNotes: [
          "Compact unit described with solid suction drum and suction inserts",
          "Electronic drafting FLEXIdraft and intermediate-drive option",
          "Four-spindle tape drive",
          "Detect air-guide element",
          "SERVOgrip doffing",
          "ISM is described as an option in this catalog"
        ]
      },
      {
        id: "k46-rieter-maintenance-list",
        sourceType: "manufacturer-official",
        title: "Ring and Compact Spinning Maintenance Packages",
        url: "https://www.rieter.com/fileadmin/user_upload/services/documents/after-sales/maintenance-packages/ring-and-compact-spinning-maintenance-packages-brochure-3877-en.pdf",
        revision: "brochure revision as published at access",
        accessedAt: "2026-11-26",
        evidenceScope: "K 46 is listed in the Rieter compact spinning machine family; this listing does not validate individual machine options or technical ranges."
      },
      {
        id: "k46-rieter-case-study-2025",
        sourceType: "manufacturer-official-case-study",
        title: "Short-Balloon Setting Upgrade Maximizes Productivity",
        url: "https://www.rieter.com/sustainability/sustainability-stories/details/short-balloon-setting-upgrade-maximizes-productivity",
        publishedAt: "2025-06-18",
        accessedAt: "2026-11-26",
        evidenceScope: "Rieter describes eight K 46 machines installed in 2017 at the featured mill and a specific short-balloon upgrade. Reported upgrade results are case-specific, not general K 46 operating specifications."
      }
    ]
  },
  {
    manufacturer: "Rieter",
    machineFamily: "RING",
    technology: "compact",
    model: "K 48",
    sourceRecords: [
      {
        id: "k48-product-page",
        sourceType: "manufacturer-official-product-page",
        title: "Compact-Spinning Machine K 48",
        url: "https://www.rieter.com/tr/ueruenler/sistemler/kompakt-iplikcilik-makinalari/kompakt-iplik-makinasi-k-48",
        accessedAt: "2026-11-26",
        specifications: [
          { key: "yarnCount", value: "Ne 20–160; Ne 250 optional", qualification: "product-page summary" },
          { key: "rawMaterialRange", value: "Cotton >27 mm; man-made fibers and blends up to 51 mm", qualification: "product-page summary; exact fiber/material suitability remains configuration-dependent" },
          { key: "twistRange", value: "200–3000", unit: "T/m" },
          { key: "mechanicalDraft", value: "8–120", unit: "fold", qualification: "product-page value" },
          { key: "technologicalDraftRecommendation", value: "8–80", unit: "fold", qualification: "recommendation stated by Rieter" },
          { key: "spindleSpeed", value: 28000, unit: "rpm", qualification: "up to" },
          { key: "deliverySpeed", value: 40, unit: "m/min", qualification: "up to" },
          { key: "maximumSpindles", value: 1824, unit: "spindles", qualification: "overall maximum stated on the product page; gauge-specific capacity is detailed in the V6 brochure" },
          { key: "spindleGauge", value: "70 / 75", unit: "mm" }
        ],
        equipmentNotes: [
          "Highly wear-resistant compacting unit; the product page states that no additional suction system is required for this compacting design",
          "Detect air-guide element monitors the compacting process at each spinning position",
          "Optimized one-duct suction system for compacting",
          "ISM Premium",
          "SERVOdisc cop transport; Rieter states 12% faster cop transport for systems linked to the winding machine",
          "25% faster doffing with a 90-second cycle, as stated on the product page",
          "Short-balloon setting; applicability to an installed machine and any retrofit must be confirmed",
          "SERVOtrail roving-bobbin transport",
          "ROBOspin automated piecing",
          "Multilink / Multilot winding-machine connection",
          "High-Speed Package: LENA 28 spindle, DUI 16 tube/spindle dimension, 34 mm ring"
        ]
      },
      {
        id: "k48-brochure-v6-tr",
        sourceType: "manufacturer-official-brochure",
        title: "Kompakt İplik Makinası K 48",
        url: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-k-48-compact-spinning-machine-brochure-3237-v6-99474-tr.pdf",
        revision: "V6, Turkish",
        accessedAt: "2026-11-26",
        specifications: [
          { key: "cottonYarnCountStandard", value: "29.5–3.7 tex; Nm 34–270; Ne 20–160" },
          { key: "manMadeFiberAndBlendYarnCountStandard", value: "29.5–6 tex; Nm 34–169; Ne 20–100" },
          { key: "cottonYarnCountOptional", value: "29.5–2.4 tex; Nm 34–423; Ne 20–250" },
          { key: "twistRange", value: "200–3000", unit: "T/m" },
          { key: "mechanicalDraft", value: "8–130", unit: "fold", qualification: "V6 brochure value; do not merge with product-page value" },
          { key: "technologicalDraft", value: "8–80", unit: "fold" },
          { key: "variospinMechanicalDraft", value: "6–250", unit: "fold" },
          { key: "spindleSpeed", value: 28000, unit: "rpm", qualification: "mechanical, up to" },
          { key: "mainDriveMotor", value: "55; 75 / 90 / 110 IE4", unit: "kW", qualification: "dependent on spindle count and motor option" },
          { key: "minimumCompressedAirSupplyPressure", value: 7, unit: "bar" },
          { key: "maximumSpindlesAt70mmGauge", value: 1824, unit: "spindles" },
          { key: "maximumSpindlesAt75mmGauge", value: 1632, unit: "spindles" },
          { key: "minimumSpindles", value: 288, unit: "spindles", qualification: "144 on request" },
          { key: "spindlesPerSection", value: 48, unit: "spindles" },
          { key: "ringDiametersAt70mmGauge", value: "34 / 36 / 38 / 40 / 42 / 45", unit: "mm" },
          { key: "ringDiametersAt75mmGauge", value: "42 / 45 / 48 / 51 / 54", unit: "mm", qualification: "54 mm shown in parentheses in the brochure" },
          { key: "tubeLengthAt70mmGauge", value: "180–230", unit: "mm" },
          { key: "tubeLengthAt75mmGauge", value: "220–250", unit: "mm" },
          { key: "tubeSpindleDiameterOptions", value: "DUI 18 / DUI 20", qualification: "DUI 16 is associated with LENA 28 spindle and 34 mm ring" },
          { key: "draftingSystemDriveStandard", value: "5–17.5", unit: "kW" },
          { key: "draftingSystemDriveWithoutIMD", value: "4.4–8.8", unit: "kW" },
          { key: "draftingSystemDriveVARIOspin", value: "4.4–15.6", unit: "kW" },
          { key: "ringRailDrive", value: 1.75, unit: "kW" },
          { key: "mainsVoltage", value: "380–440", unit: "V" },
          { key: "mainsFrequency", value: "50 / 60", unit: "Hz" },
          { key: "compressedAirConsumption", value: "approx. 1.5 / 1.75 / 2", unit: "Nm³/h", qualification: "up to 1440 / 1632 / 1824 spindles respectively" },
          { key: "requiredUnderpressureAtTransitionPoint", value: "50–200", unit: "Pa" }
        ],
        equipmentNotes: [
          "Wear-resistant sieve drum and Detect air-guide element",
          "Brochure describes compacting without a separate additional suction system",
          "High-Speed Package component compatibility must be verified against the machine configuration"
        ]
      }
    ]
  }
];

export const RIETER_COMPACT_RING_MACHINE_REFERENCES = deepFreeze(REFERENCES);

export function listRieterCompactRingMachineReferences() {
  return RIETER_COMPACT_RING_MACHINE_REFERENCES;
}

export function getRieterCompactRingMachineReference(model) {
  if (typeof model !== "string" || !model.trim()) throw new Error("A Rieter compact ring machine model is required.");
  const normalized = model.trim().toUpperCase().replace(/\s+/g, "");
  return RIETER_COMPACT_RING_MACHINE_REFERENCES.find((entry) => entry.model.toUpperCase().replace(/\s+/g, "") === normalized) ?? null;
}
